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
    'nuxt-gtag',
    '@nuxtjs/seo',
  ],

  gtag: {
    enabled: process.env.NODE_ENV === 'production',
    id: process.env.NUXT_PUBLIC_GTAG_ID,
  },

  // SEO — source de vérité pour l'URL, le nom et la locale
  site: {
    url: process.env.NUXT_PUBLIC_SITE_URL || 'https://election.blogueurs.bj',
    name: 'Guide Électoral Bénin',
    defaultLocale: 'fr',
  },

  // Robots.txt 
  // blockNonSeoBots: false => les crawlers LLM (GPTBot, Claude-Web, Perplexity…)
  //   sont autorisés pour le GEO (Generative Engine Optimization).
  // Note : on ne bloque PAS /api/ en entier (faux positif pour apps SSR) —
  //   on bloque uniquement les routes sensibles (auth, uploads, mutations).
  robots: {
    blockNonSeoBots: false,
    groups: [
      {
        userAgent: ['*'],
        disallow: [
          '/maintenance',
          '/api/auth/',
          '/api/pvs/upload',
          '/api/incidents/create',
        ],
      },
    ],
  },

  // Sitemap XML dynamique
  // Les routes statiques sont auto-découvertes par @nuxtjs/sitemap.
  // Les routes dynamiques (élections, candidats, actualités, docs) sont
  // générées via des endpoints dédiés qui interrogent Directus.
  sitemap: {
    exclude: [
      '/maintenance',
      '/candidats',
      '/candidats/**',
      '/carte-electorale',
      '/carte-electorale/**',
    ],
    sources: [
      '/api/sitemap/elections',
      '/api/sitemap/candidates',
      '/api/sitemap/news',
      '/api/sitemap/documents',
    ],
  },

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