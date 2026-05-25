import { vi } from 'vitest'

vi.mock('@/lib/prisma', () => ({
  prisma: {
    coupon: {
      findUnique: vi.fn(),
    },
    review: {
      findMany: vi.fn(),
      create: vi.fn(),
    },
  },
}))
