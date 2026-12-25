/** Everything the owner has made of one kind, drafts included. */
export const useCatalogue = (kind: Kind) =>
  useFetch<ManagedItem[]>(`/api/admin/${kind}`, { key: `catalogue-${kind}`, default: () => [] })

export const useManagedLabels = () =>
  useFetch<ManagedLabels>('/api/admin/labels', {
    key: 'managed-labels',
    default: () => ({ types: [], categories: [], productCategories: [], tags: [] }),
  })

export const nameOf = (item: { name?: string; title?: string }) => item.name ?? item.title ?? ''

/** Whether visitors can see it, in a word. */
export function standing({ status, publishedAt }: Pick<ManagedItem, 'status' | 'publishedAt'>) {
  if (status === 'draft') return 'Draft'
  return publishedAt && new Date(publishedAt) > new Date() ? 'Scheduled' : 'Published'
}
