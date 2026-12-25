// Every page needs these, so they're fetched once and shared.

const NO_LABELS: Labels = { types: [], categories: [], productCategories: [] }

/** The sections and categories visitors can browse. */
export const useLabels = () =>
  useFetch<Labels>('/api/labels', { key: 'labels', default: () => NO_LABELS })

/** The hero, the disclosure and other settings for the whole site. */
export const useSite = () =>
  useFetch<Site>('/api/site', {
    key: 'site',
    default: () => ({
      heroImageId: null,
      heroTitle: 'Come on, lads.',
      heroLine: 'Make something of yourself.',
      heroText: '',
      author: 'ComeOnLads',
      disclosure: '',
    }),
  })
