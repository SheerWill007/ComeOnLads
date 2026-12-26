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
  vite: {
    plugins: [tailwindcss()],
    build: {
      rolldownOptions: {
        // A report on how long each plugin took, printed as a warning. The slow
        // ones are Vue's and Nuxt's own, so there's nothing here to act on.
        checks: { bundlerTimings: false },
      },
    },
    $client: {
      build: {
        rolldownOptions: {
          output: {
            // Three.js comes as two big files. Kept apart, they download side by
            // side, and stay in the browser's cache when the ship changes.
            codeSplitting: {
              groups: [
                { name: 'three-core', test: /[\\/]three[\\/]build[\\/]three\.core/ },
                { name: 'three', test: /[\\/]three[\\/]build[\\/]three\.module/ },
              ],
            },
          },
        },
      },
    },
  },
  hooks: {
    // Nuxt 4.7 still sets this Vite option by its old name, which Vite warns
    // about. This moves it to the new one. Remove it once Nuxt has caught up.
    'vite:extendConfig': (config) => {
      const cssSourcemap = config.css?.devSourcemap
      if (cssSourcemap === undefined) return
      delete config.css!.devSourcemap
      Object.assign(config, { dev: { ...config.dev, sourcemap: { css: cssSourcemap } } })
    },
  },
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
