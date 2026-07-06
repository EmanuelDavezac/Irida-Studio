import { describe, it, expect, vi, beforeEach } from 'vitest'
import { POST } from '@/app/api/webhook/mercadopago/route'
import { prisma } from '@/lib/prisma'
import MercadoPago, { Payment } from 'mercadopago'

// Mock Prisma
vi.mock('@/lib/prisma', () => ({
  prisma: {
    order: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
  },
}))

// Mock MercadoPago
const getMock = vi.fn()
vi.mock('mercadopago', () => {
  return {
    default: vi.fn().mockImplementation(function() { return {} }),
    Payment: vi.fn().mockImplementation(function() {
      return {
        get: getMock,
      }
    }),
  }
})

import { Payment as MockPayment } from 'mercadopago'
const mockedPaymentGet = new MockPayment({} as any).get as any

function makeRequest(body: object, headers: Record<string, string> = {}) {
  return new Request('http://localhost/api/webhook/mercadopago', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  })
}

describe('POST /api/webhook/mercadopago', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    process.env.MP_ACCESS_TOKEN = 'test-token'
  })

  it('ignora eventos que no son de pago', async () => {
    const res = await POST(makeRequest({ type: 'test' }) as any)
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.ok).toBe(true)
  })

  it('actualiza pedido a PAID si el pago está aprobado', async () => {
    const orderId = 'test-order-id'
    const paymentId = '12345'
    
    // Setup MP mock
    mockedPaymentGet.mockResolvedValue({
      status: 'approved',
      external_reference: orderId,
      order: { id: 'mp-order-123' },
    })

    // Setup Prisma mock
    ;(prisma.order.findUnique as any).mockResolvedValue({
      id: orderId,
      status: 'PENDING',
      buyerEmail: 'test@example.com',
    })
    ;(prisma.order.update as any).mockResolvedValue({
      id: orderId,
      status: 'PAID',
      buyerEmail: 'test@example.com',
      number: 'IRI-123',
      OrderItem: [],
    })

    const res = await POST(makeRequest({
      type: 'payment',
      data: { id: paymentId }
    }) as any)

    expect(res.status).toBe(200)
    expect(prisma.order.update).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: orderId },
      data: expect.objectContaining({ status: 'PAID' })
    }))
  })

  it('no actualiza si el pago no está aprobado', async () => {
    const paymentId = '12345'
    
    mockedPaymentGet.mockResolvedValue({
      status: 'pending',
      external_reference: 'some-id',
    })

    const res = await POST(makeRequest({
      type: 'payment',
      data: { id: paymentId }
    }) as any)

    expect(res.status).toBe(200)
    expect(prisma.order.update).not.toHaveBeenCalled()
  })
})
