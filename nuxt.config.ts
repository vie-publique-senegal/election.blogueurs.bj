// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  extends: [
    '../vpsn/layers/vpsn-elections'
  ],

  modules: [
    '@nuxt/a11y',
    '@nuxt/content',
    '@nuxt/image',
    '@nuxt/ui',
    '@nuxt/test-utils'
  ]
})