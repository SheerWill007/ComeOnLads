export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Europe/London',
  })

export const formatPrice = (price: string, currency: string) =>
  new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency,
    trailingZeroDisplay: 'stripIfInteger',
  }).format(Number(price))

export const articlePath = ({ type, slug }: { type: Label; slug: string }) => `/${type.slug}/${slug}`

/** Plain text typed into a box, as the paragraphs it was typed in. */
export const paragraphs = (text: string) => text.split(/\n+/).filter((line) => line.trim())

/** Whether a product, or anything shown with it, has a link that pays us. */
export const hasAffiliateLink = (product: Product): boolean =>
  [product, ...product.alternatives].some(({ url, isAffiliate }) => url && isAffiliate)
