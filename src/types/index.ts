export type Category = string

export const CATEGORY_LABELS: Record<string, string> = {
  stickers: 'Stickers',
  agenditas: 'Agenditas',
  cumpleanos: 'Cumpleaños',
  fotitos: 'Fotitos',
  llaveros: 'Llaveros',
  emprendimiento: 'Emprendimiento',
  albumes: 'Álbumes',
  'a-pintar': '¡A pintar!',
  bitacoras: 'Bitácora · Anotador',
  'hola-mundo': 'Hola mundo',
}

export interface Variant {
  id: string
  name: string
  price?: number
}

export interface Product {
  id: string
  slug: string
  name: string
  price: number | null
  shortDescription: string
  description: string
  category: Category
  categoryLabel?: string
  images: string[]
  featured: boolean
  variants?: Variant[]
  inStock: boolean
}

export interface CartItem {
  id: string
  product: Product
  variant?: Variant
  quantity: number
}
