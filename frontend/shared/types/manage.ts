/** What the owner's screens send and receive. */
import type { Block, Image, Label, Labels, Purchase, Seo, Tier } from './content'

export interface Publishing extends Seo {
  slug: string
  status: 'draft' | 'published'
  publishedAt: string | null
  featured: boolean
}

export interface ArticleInput extends Publishing {
  title: string
  summary: string
  author: string
  typeId: number | null
  categoryId: number | null
  imageId: string | null
  tags: string[]
  content: Block
}

export interface ProductInput extends Publishing, Purchase {
  summary: string
  reason: string
  features: string[]
  categoryId: number | null
  imageId: string | null
  priceCheckedOn: string | null
  alternatives: { productId: number; tier: Tier }[]
}

export interface CollectionInput extends Publishing {
  title: string
  summary: string
  intro: string
  imageId: string | null
  products: { productId: number; note: string }[]
}

/** One line in a list of articles, products or collections. */
export interface ManagedItem {
  id: number
  slug: string
  /** Products have a name, and the rest have a title. */
  name?: string
  title?: string
  status: 'draft' | 'published'
  publishedAt: string | null
  updatedAt: string
  featuredPosition: number | null
  image: Image | null
  typeId?: number
  categoryId?: number | null
  merchant?: string
  url?: string | null
}

export interface ManagedLabels extends Labels {
  tags: (Label & { id: number; count: number })[]
}

export type Kind = 'articles' | 'products' | 'collections'
