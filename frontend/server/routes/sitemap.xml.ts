const escape = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

export default defineEventHandler(async (event) => {
  const { apiUrl } = useRuntimeConfig(event)
  const pages = await $fetch<{ path: string; updatedAt?: string }[]>('/api/pages', { baseURL: apiUrl })
  const base = siteUrl(event)
  const all: typeof pages = [
    { path: '/' },
    { path: '/essentials' },
    { path: '/collections' },
    { path: '/affiliate-disclosure' },
    ...pages,
  ]
  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${all
  .map(
    ({ path, updatedAt }) =>
      `  <url><loc>${escape(base + path)}</loc>${updatedAt ? `<lastmod>${updatedAt}</lastmod>` : ''}</url>`,
  )
  .join('\n')}
</urlset>
`
})
