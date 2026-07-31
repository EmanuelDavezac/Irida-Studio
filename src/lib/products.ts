import { prisma } from '@/lib/prisma'
import type { Product, Category } from '@/types'

export interface CategoryOption {
  slug: string
  label: string
}

export async function getAllCategories(): Promise<CategoryOption[]> {
  let categories = await prisma.category.findMany({ orderBy: { createdAt: 'asc' } })

  if (categories.length === 0) {
    const defaults = [
      { slug: 'stickers', label: 'Stickers' },
      { slug: 'agenditas', label: 'Agenditas' },
      { slug: 'cumpleanos', label: 'Cumpleaños' },
      { slug: 'fotitos', label: 'Fotitos' },
      { slug: 'llaveros', label: 'Llaveros' },
      { slug: 'emprendimiento', label: 'Emprendimiento' },
      { slug: 'albumes', label: 'Álbumes' },
      { slug: 'a-pintar', label: '¡A pintar!' },
      { slug: 'bitacoras', label: 'Bitácora · Anotador' },
      { slug: 'hola-mundo', label: 'Hola mundo' },
    ]
    await prisma.category.createMany({ data: defaults, skipDuplicates: true })
    categories = await prisma.category.findMany({ orderBy: { createdAt: 'asc' } })
  }

  return categories.map((c) => ({ slug: c.slug, label: c.label }))
}

export async function getCategoryLabelsMap(): Promise<Record<string, string>> {
  const categories = await getAllCategories()
  const map: Record<string, string> = {}
  for (const c of categories) {
    map[c.slug] = c.label
  }
  return map
}

function mapProduct(
  p: {
    id: string
    name: string
    slug: string
    price: number | null
    shortDescription: string
    description: string | null
    category: string
    images: string[]
    featured: boolean
    inStock: boolean
    variants: { id: string; name: string; price: number | null }[]
  },
  categoryLabel?: string
): Product {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    price: p.price,
    shortDescription: p.shortDescription,
    description: p.description ?? '',
    category: p.category as Category,
    categoryLabel,
    images: p.images,
    featured: p.featured,
    inStock: p.inStock,
    variants: p.variants.map((v) => ({ id: v.id, name: v.name, price: v.price ?? undefined })),
  }
}

const include = { variants: true } as const

export async function getAllProducts(): Promise<Product[]> {
  const [products, labelsMap] = await Promise.all([
    prisma.product.findMany({ include, orderBy: { createdAt: 'asc' } }),
    getCategoryLabelsMap(),
  ])
  return products.map((p) => mapProduct(p, labelsMap[p.category]))
}

export async function getFeaturedProducts(): Promise<Product[]> {
  const [products, labelsMap] = await Promise.all([
    prisma.product.findMany({
      where: { featured: true },
      include,
      orderBy: { createdAt: 'asc' },
    }),
    getCategoryLabelsMap(),
  ])
  return products.map((p) => mapProduct(p, labelsMap[p.category]))
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  const [product, labelsMap] = await Promise.all([
    prisma.product.findUnique({ where: { slug }, include }),
    getCategoryLabelsMap(),
  ])
  return product ? mapProduct(product, labelsMap[product.category]) : undefined
}

export async function getProductsByCategory(category: Category): Promise<Product[]> {
  const [products, labelsMap] = await Promise.all([
    prisma.product.findMany({
      where: { category },
      include,
      orderBy: { createdAt: 'asc' },
    }),
    getCategoryLabelsMap(),
  ])
  return products.map((p) => mapProduct(p, labelsMap[p.category]))
}

export async function getAllSlugs(): Promise<string[]> {
  const products = await prisma.product.findMany({ select: { slug: true } })
  return products.map((p) => p.slug)
}
