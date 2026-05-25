import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  const { code, subtotal } = await req.json()

  if (!code?.trim()) {
    return NextResponse.json({ error: 'Código requerido' }, { status: 400 })
  }

  const coupon = await prisma.coupon.findUnique({
    where: { code: code.trim().toUpperCase() },
  })

  if (!coupon || !coupon.active) {
    return NextResponse.json({ error: 'Cupón inválido' }, { status: 404 })
  }

  if (coupon.expiresAt && coupon.expiresAt < new Date()) {
    return NextResponse.json({ error: 'Cupón vencido' }, { status: 400 })
  }

  if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
    return NextResponse.json({ error: 'Cupón sin usos disponibles' }, { status: 400 })
  }

  if (coupon.minPurchase !== null && subtotal < coupon.minPurchase) {
    return NextResponse.json(
      { error: `Mínimo de compra: $${coupon.minPurchase}` },
      { status: 400 }
    )
  }

  return NextResponse.json({
    code: coupon.code,
    type: coupon.type,
    value: coupon.value,
  })
}
