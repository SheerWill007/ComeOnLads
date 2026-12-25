interface PageSeo {
  title: string
  description?: string
  imageId?: string | null
  type?: 'website' | 'article'
  /** Facts about the page that search engines can read, in schema.org's terms. */
  schema?: Record<string, unknown>[]
}

/** The title, description, sharing picture and structured data for a page. `base` is the site's own address. */
export function usePageSeo(describe: (base: string) => PageSeo) {
  const { origin } = useRequestURL()
  const route = useRoute()
  const base = useRuntimeConfig().public.siteUrl || origin
  const page = () => describe(base)
  // Pages of a list are different pages, but a link's tracking tags aren't.
  const url = computed(
    () => base + route.path + (Number(route.query.page) > 1 ? `?page=${Number(route.query.page)}` : ''),
  )
  const image = () => {
    const { imageId } = page()
    return imageId ? base + photoUrl(imageId) : `${base}/share.jpg`
  }

  useSeoMeta({
    title: () => page().title,
    description: () => page().description || undefined,
    ogTitle: () => page().title,
    ogDescription: () => page().description || undefined,
    ogType: () => page().type ?? 'website',
    ogSiteName: 'ComeOnLads',
    ogLocale: 'en_GB',
    ogUrl: url,
    ogImage: image,
    twitterCard: 'summary_large_image',
  })
  useHead({
    link: [{ rel: 'canonical', href: url }],
    script: () =>
      page().schema?.length
        ? [
            {
              type: 'application/ld+json',
              // "<" is escaped so that no title can close the script early.
              innerHTML: JSON.stringify({
                '@context': 'https://schema.org',
                '@graph': page().schema,
              }).replaceAll('<', '\\u003c'),
            },
          ]
        : [],
  })
}

/** The trail of pages above this one. */
export const breadcrumbs = (base: string, trail: { name: string; path: string }[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: trail.map(({ name, path }, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name,
    item: base + path,
  })),
})
