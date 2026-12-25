export default defineEventHandler((event) => {
  setHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  return `User-agent: *
Disallow: /admin
Disallow: /login
Disallow: /search
Allow: /api/images/
Disallow: /api/

Sitemap: ${siteUrl(event)}/sitemap.xml
`
})
