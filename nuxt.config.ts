// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  future: {
    compatibilityVersion: 4,
  },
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
    '@nuxt/test-utils',
    '@vueuse/nuxt'
  ],

  css: ['~/assets/css/main.css'],

  colorMode: {
    preference: 'light',
  },

  image: {
    providers: {
      cms: {
        provider: './app/providers/cms-image.ts',
        options: {
          baseURL: '/cms',
        },
      },
    },
    domains: ['localhost'],
    alias: {
      cms: '/cms',
    },
    directus: {
      // This URL needs to include the final `assets/` directory
      baseURL: process.env.CMS_API_URL_ASSETS!,
    },
  },

  runtimeConfig: {
    cmsApiUrl: process.env.CMS_API_URL,
    cmsApiKey: process.env.CMS_API_KEY,
  }
})