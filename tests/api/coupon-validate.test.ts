import { describe, it, expect, vi, beforeEach } from 'vitest'
import { POST } from '@/app/api/coupons/validate/route'
import { prisma } from '@/lib/prisma'

const mockPrisma = prisma as unknown as {
  coupon: { findUnique: ReturnType<typeof vi.fn> }
}

function makeRequest(body: object) {
  return new Request('http://localhost/api/coupons/validate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

beforeEach(() => vi.clearAllMocks())

describe('POST /api/coupons/validate', () => {
  it('rechaza si no se envía código', async () => {
    const res = await POST(makeRequest({ subtotal: 1000 }) as any)
    expect(res.status).toBe(400)
  })

  it('rechaza cupón inexistente', async () => {
    mockPrisma.coupon.findUnique.mockResolvedValue(null)
    const res = await POST(makeRequest({ code: 'FALSO', subtotal: 1000 }) as any)
    expect(res.status).toBe(404)
    const data = await res.json()
    expect(data.error).toBe('Cupón inválido')
  })

  it('rechaza cupón inactivo', async () => {
    mockPrisma.coupon.findUnique.mockResolvedValue({
      code: 'INACTIVO', active: false, type: 'PERCENT', value: 10,
      expiresAt: null, maxUses: null, usedCount: 0, minPurchase: null,
    })
    const res = await POST(makeRequest({ code: 'INACTIVO', subtotal: 1000 }) as any)
    expect(res.status).toBe(404)
  })

  it('rechaza cupón vencido', async () => {
    mockPrisma.coupon.findUnique.mockResolvedValue({
      code: 'VENCIDO', active: true, type: 'PERCENT', value: 10,
      expiresAt: new Date('2020-01-01'), maxUses: null, usedCount: 0, minPurchase: null,
    })
    const res = await POST(makeRequest({ code: 'VENCIDO', subtotal: 1000 }) as any)
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('Cupón vencido')
  })

  it('rechaza si se superaron los usos máximos', async () => {
    mockPrisma.coupon.findUnique.mockResolvedValue({
      code: 'AGOTADO', active: true, type: 'PERCENT', value: 10,
      expiresAt: null, maxUses: 5, usedCount: 5, minPurchase: null,
    })
    const res = await POST(makeRequest({ code: 'AGOTADO', subtotal: 1000 }) as any)
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('Cupón sin usos disponibles')
  })

  it('rechaza si no cumple mínimo de compra', async () => {
    mockPrisma.coupon.findUnique.mockResolvedValue({
      code: 'MIN5000', active: true, type: 'PERCENT', value: 10,
      expiresAt: null, maxUses: null, usedCount: 0, minPurchase: 5000,
    })
    const res = await POST(makeRequest({ code: 'MIN5000', subtotal: 1000 }) as any)
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toContain('5000')
  })

  it('aprueba cupón porcentual válido', async () => {
    mockPrisma.coupon.findUnique.mockResolvedValue({
      code: 'IRIDA10', active: true, type: 'PERCENT', value: 10,
      expiresAt: null, maxUses: null, usedCount: 0, minPurchase: null,
    })
    const res = await POST(makeRequest({ code: 'IRIDA10', subtotal: 5000 }) as any)
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.type).toBe('PERCENT')
    expect(data.value).toBe(10)
  })

  it('aprueba cupón de monto fijo válido', async () => {
    mockPrisma.coupon.findUnique.mockResolvedValue({
      code: 'FIJO500', active: true, type: 'FIXED', value: 500,
      expiresAt: null, maxUses: null, usedCount: 0, minPurchase: null,
    })
    const res = await POST(makeRequest({ code: 'FIJO500', subtotal: 2000 }) as any)
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.type).toBe('FIXED')
    expect(data.value).toBe(500)
  })
})
