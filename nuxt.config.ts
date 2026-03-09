// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  future: {
    compatibilityVersion: 4,
  },
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  extends: [
    process.env.NODE_ENV === 'production'
      ? 'github:vie-publique-senegal/vie-publique.sn/layers/vpsn-elections#chore/elections-layers',
      '../vpsn/layers/vpsn-elections',
  ],

  app: {
    head: {
      link: [
        { rel: 'icon', type: 'image/png', href: '/images/logo-abb.png' },
        { rel: 'apple-touch-icon', href: '/images/logo-abb.png' },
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

  css: ['~/assets/css/app.css'],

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
          '/docs': {
            target: `${process.env.CMS_API_URL}/assets`,
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/docs/, ''),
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
    quiet: true,
  },

  vite: {
    build: {
      chunkSizeWarningLimit: 1000,
    },
    server: {
      fs: {
        strict: false,
        allow: [process.cwd(), `${process.cwd()}/node_modules`],
      },
    },
  },

  runtimeConfig: {
    cmsApiUrl: process.env.CMS_API_URL,
    cmsApiKey: process.env.CMS_API_KEY,
  },

  hooks: {
    // Crée les routes /elections-benin/* en miroir des pages /elections-senegal/* du layer
    'pages:extend'(pages) {
      const electionPages = pages.filter(p => p.path.startsWith('/elections-senegal'));
      for (const page of electionPages) {
        pages.push({
          ...page,
          path: page.path.replace('/elections-senegal', '/elections-benin'),
          name: (page.name || '').replace('elections-senegal', 'elections-benin') || undefined,
        });
      }
    },
  },
})