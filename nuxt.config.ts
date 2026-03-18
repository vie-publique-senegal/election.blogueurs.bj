// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  future: {
    compatibilityVersion: 4,
  },
  compatibilityDate: '2025-07-15',
  devtools: { enabled: process.env.NODE_ENV !== 'production' },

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
          type: 'text/javascript',
          innerHTML: `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window, document, "clarity", "script", "vu9zyx9lzz");`,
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
      umamiUrl: process.env.NUXT_PUBLIC_UMAMI_URL,
      maintenanceMode: process.env.NUXT_PUBLIC_MAINTENANCE_MODE === 'true',

      // ─── Feature Flags ───────────────────────────────────────────────────────
      // Les valeurs ci-dessous sont les DÉFAUTS pour ce déploiement Bénin.
      // Chaque flag peut être surchargé au runtime via une variable d'env.
      // Convention Nuxt : runtimeConfig.public.features.pvs → NUXT_PUBLIC_FEATURES_PVS
      // Voir docs/feature-flags.md pour la liste complète et les usages.
      features: {
        pvs:       true,   // NUXT_PUBLIC_FEATURES_PVS
        incidents: true,   // NUXT_PUBLIC_FEATURES_INCIDENTS
        resultats: false,  // NUXT_PUBLIC_FEATURES_RESULTATS (à venir)
      },
    },
  },
})