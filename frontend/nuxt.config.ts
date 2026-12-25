import tailwindcss from '@tailwindcss/vite'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['shadcn-nuxt'],
  shadcn: { prefix: 'Ui', componentDir: '@/components/ui' },
  css: [
    '@fontsource/im-fell-double-pica/latin-400.css',
    '@fontsource-variable/eb-garamond/wght.css',
    '@fontsource-variable/eb-garamond/wght-italic.css',
    'lenis/dist/lenis.css',
    '~/assets/main.css',
  ],
  vite: { plugins: [tailwindcss()] },
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      meta: [{ name: 'theme-color', content: '#10241d' }],
    },
  },
  runtimeConfig: {
    // Where the Nest backend runs. Override with NUXT_API_URL.
    apiUrl: 'http://localhost:3001',
    public: {
      // The address search engines and shared links should use. Vercel knows its
      // own, and NUXT_PUBLIC_SITE_URL is for a custom domain.
      siteUrl: process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : '',
    },
  },
  routeRules: {
    // Where the two lists used to be.
    '/do': { redirect: { to: '/skills', statusCode: 301 } },
    '/have': { redirect: { to: '/essentials', statusCode: 301 } },
    // The films are big and never change, so browsers keep them for a month.
    '/films/**': { headers: { 'Cache-Control': 'public, max-age=2592000' } },
  },
})
