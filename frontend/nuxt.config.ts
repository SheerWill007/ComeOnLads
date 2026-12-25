// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  css: ['@fontsource-variable/archivo/wdth.css', '~/assets/main.css'],
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
    },
  },
  runtimeConfig: {
    // Where the Nest backend runs. Override with NUXT_API_URL.
    apiUrl: 'http://localhost:3001',
  },
})
