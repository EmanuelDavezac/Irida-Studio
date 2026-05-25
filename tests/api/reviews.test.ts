import { describe, it, expect, vi, beforeEach } from 'vitest'
import { GET, POST } from '@/app/api/reviews/route'
import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'

const mockPrisma = prisma as unknown as {
  review: {
    findMany: ReturnType<typeof vi.fn>
    create: ReturnType<typeof vi.fn>
  }
}

beforeEach(() => vi.clearAllMocks())

describe('GET /api/reviews', () => {
  it('requiere slug', async () => {
    const req = new NextRequest('http://localhost/api/reviews')
    const res = await GET(req)
    expect(res.status).toBe(400)
  })

  it('retorna reseñas aprobadas del producto', async () => {
    const fakeReviews = [
      { id: '1', productSlug: 'llavero', name: 'Ana', rating: 5, comment: 'Hermoso', approved: true },
    ]
    mockPrisma.review.findMany.mockResolvedValue(fakeReviews)
    const req = new NextRequest('http://localhost/api/reviews?slug=llavero')
    const res = await GET(req)
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data).toHaveLength(1)
    expect(data[0].name).toBe('Ana')
  })
})

describe('POST /api/reviews', () => {
  it('rechaza si faltan campos', async () => {
    const req = new Request('http://localhost/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productSlug: 'llavero', rating: 5 }),
    })
    const res = await POST(req as any)
    expect(res.status).toBe(400)
  })

  it('rechaza rating fuera de rango', async () => {
    const req = new Request('http://localhost/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productSlug: 'llavero', name: 'Ana', rating: 6, comment: 'Bueno' }),
    })
    const res = await POST(req as any)
    expect(res.status).toBe(400)
  })

  it('crea reseña pendiente de aprobación', async () => {
    const fakeReview = { id: '1', productSlug: 'llavero', name: 'Ana', rating: 5, comment: 'Hermoso', approved: false }
    mockPrisma.review.create.mockResolvedValue(fakeReview)
    const req = new Request('http://localhost/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productSlug: 'llavero', name: 'Ana', rating: 5, comment: 'Hermoso' }),
    })
    const res = await POST(req as any)
    expect(res.status).toBe(201)
    const data = await res.json()
    expect(data.approved).toBe(false)
  })
})
