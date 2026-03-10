// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  future: {
    compatibilityVersion: 4,
  },
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  app: {
    head: {
      title: 'Guide Électoral Bénin',
      meta: [
        { name: 'description', content: 'Votre guide complet pour les élections au Bénin.' },
      ],
      link: [
        { rel: 'icon', type: 'image/png', href: '/images/logo-abb.png' },
        { rel: 'apple-touch-icon', href: '/images/logo-abb.png' },
      ],
      script: [
        {
          src: `${process.env.NUXT_PUBLIC_UMAMI_URL}/script.js`,
          async: true,
          defer: true,
          'data-website-id': 'f6317adf-58f0-428f-9686-70ce4e744b27',
        },
      ],
    },
  },

  modules: [
    '@nuxt/a11y',
    '@nuxt/content',
    '@nuxt/image',
    '@nuxt/ui',
    '@nuxt/test-utils',
    '@vueuse/nuxt',
    '@nuxtjs/leaflet',
  ],

  css: ['~/assets/css/main.css'],

  colorMode: {
    preference: 'system',
    fallback: 'light',
    classSuffix: '',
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
      baseURL: process.env.CMS_API_URL_ASSETS!,
    },
  },

  nitro: {
    devProxy: process.env.CMS_API_URL
      ? {
          '/cms': {
            target: `${process.env.CMS_API_URL}/assets`,
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/cms/, ''),
          },
        }
      : {},
  },

  routeRules: {
    '/cms/**': {
      proxy: process.env.CMS_API_URL + '/assets/**',
    },
  },

  tailwindcss: {
    configPath: './tailwind.config.ts',
    viewer: true,
  },

  runtimeConfig: {
    cmsApiUrl: process.env.CMS_API_URL,
    cmsApiKey: process.env.CMS_API_KEY,
    public: {
      directusUrl: process.env.CMS_API_URL,
    }
  },
})