/** What the backend sends to visitors. Kept in step with it by hand. */

export interface Image {
  id: string
  alt: string
  width: number | null
  height: number | null
}

/** The name and address of a category, tag or section. */
export interface Label {
  slug: string
  name: string
}

export interface Block {
  type: string
  attrs?: Record<string, unknown>
  text?: string
  marks?: { type: string; attrs?: Record<string, unknown> }[]
  content?: Block[]
}

export interface Seo {
  seoTitle: string
  seoDescription: string
  socialImageId: string | null
}

export interface ArticleSummary {
  id: number
  slug: string
  title: string
  summary: string
  author: string
  readingMinutes: number
  publishedAt: string | null
  type: Label
  category: Label | null
  image: Image | null
}

export type Tier = 'budget' | 'mid-range' | 'premium'

/** The parts of a product that a link to its shop needs. */
export interface Purchase {
  name: string
  merchant: string
  url: string | null
  isAffiliate: boolean
  price: string | null
  currency: string
}

export interface Alternative extends Purchase {
  tier: Tier
  id: number
  slug: string
  summary: string
  image: Image | null
}

export interface Product extends Purchase {
  id: number
  slug: string
  summary: string
  reason: string
  features: string[]
  image: Image | null
  category: Label | null
  priceCheckedOn: string | null
  isPublic: boolean
  alternatives: Alternative[]
}

export interface Article extends ArticleSummary, Seo {
  content: Block
  tags: Label[]
  updatedAt: string
  products: Product[]
  images: Image[]
  related: ArticleSummary[]
  more: ArticleSummary[]
}

export interface ProductPage extends Product, Seo {
  articles: ArticleSummary[]
  collections: { slug: string; title: string }[]
}

export interface CollectionSummary {
  id: number
  slug: string
  title: string
  summary: string
  image: Image | null
  productCount: number
}

export interface Collection extends CollectionSummary, Seo {
  intro: string
  products: (Product & { note: string })[]
}

/** What an address returns when its page has moved. */
export interface Moved {
  movedTo: string
}

export interface ArticlePage {
  items: ArticleSummary[]
  page: number
  pages: number
}

export interface LabelDetails extends Label {
  id: number
  description: string
  imageId: string | null
  image: Image | null
  count: number
  inMenu?: boolean
}

export interface Labels {
  types: LabelDetails[]
  categories: LabelDetails[]
  productCategories: LabelDetails[]
}

export interface Site {
  heroImageId: string | null
  heroTitle: string
  heroLine: string
  heroText: string
  author: string
  disclosure: string
}

export interface SearchResults {
  articles: ArticleSummary[]
  products: Product[]
  collections: CollectionSummary[]
  categories: { name: string; path: string }[]
}

export interface HomeSection {
  id?: number
  kind:
    | 'statement'
    | 'featured-articles'
    | 'latest-articles'
    | 'articles-of-type'
    | 'featured-products'
    | 'collections'
    | 'categories'
    | 'newsletter'
  typeId: number | null
  heading: string
  intro: string
  visible: boolean
}

/** One part of the homepage, with whatever it shows. */
export interface HomePart extends HomeSection {
  id: number
  type?: Label
  items?: unknown[]
}
