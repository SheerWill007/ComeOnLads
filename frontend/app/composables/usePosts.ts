/** Every post, newest first. The header and the pages share one request. */
export const usePosts = () =>
  useFetch<PostSummary[]>('/api/posts', { key: 'posts', default: () => [] })
