import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (session?.user?.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { id } = await params
  await prisma.category.delete({ where: { id } })
  revalidatePath('/')
  return NextResponse.json({ ok: true })
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (session?.user?.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { id } = await params
  const { label, image } = await req.json()
  if (!label) return NextResponse.json({ error: 'label requerido' }, { status: 400 })

  const category = await prisma.category.update({
    where: { id },
    data: { label: label.trim(), ...(image !== undefined && { image: image || null }) },
  })
  revalidatePath('/')
  return NextResponse.json(category)
}
