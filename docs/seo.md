# SEO — Guide Électoral Bénin

Intégration SEO via **`@nuxtjs/seo`** v3 — solution tout-en-un qui regroupe :
`@nuxtjs/sitemap`, `@nuxtjs/robots`, `nuxt-og-image`, `nuxt-schema-org`, `nuxt-seo-utils`, `nuxt-site-config`.

---

## Architecture

```
nuxt.config.ts
  ├── site {}       → URL, nom, locale (source de vérité globale)
  ├── robots {}     → génère /robots.txt
  └── sitemap {}    → génère /sitemap.xml
        ├── routes statiques (auto-découvertes par Nuxt)
        └── sources dynamiques → /api/sitemap/*
              ├── elections    → /elections/[slug] + pages carte électorale × entités géo
              ├── candidates   → /[electionSlug]/candidats/[listSlug] + /[listSlug]/[slug]
              ├── news         → /actualites/[slug]
              └── documents    → /documents/[slug]
```

---

## Configuration (`nuxt.config.ts`)

### Site config

```ts
site: {
  url: 'https://election.blogueurs.bj',
  name: 'Guide Électoral Bénin',
  defaultLocale: 'fr',
},
```

Utilisé automatiquement pour générer les **URLs canoniques** et référencer le sitemap
dans `robots.txt`. Peut être surchargé via `NUXT_PUBLIC_SITE_URL`.

→ Doc : [nuxtseo.com/docs/nuxt-seo/getting-started/introduction](https://nuxtseo.com/docs/nuxt-seo/getting-started/introduction)

### Robots

```ts
robots: {
  blockNonSeoBots: false,   // LLM crawlers autorisés (GEO)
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
```

`blockNonSeoBots: false` laisse passer GPTBot, ClaudeBot, PerplexityBot, etc. — ce qui
permet aux LLM de citer le site comme source (**Generative Engine Optimization**).
`/api/` n'est PAS bloqué en entier — faux positif pour les apps SSR. Seules les routes
d'auth, d'upload et de mutations sont bloquées.

`/robots.txt` → [election.blogueurs.bj/robots.txt](https://election.blogueurs.bj/robots.txt)

→ Doc : [nuxtseo.com/docs/robots/getting-started/introduction](https://nuxtseo.com/docs/robots/getting-started/introduction)
→ Doc : [nuxtseo.com/docs/robots/api/config#groups-robotsgroupinput](https://nuxtseo.com/docs/robots/api/config#groups-robotsgroupinput)

### Sitemap

```ts
sitemap: {
  exclude: ['/maintenance', '/candidats', '/candidats/**'],
  sources: [
    '/api/sitemap/elections',
    '/api/sitemap/candidates',
    '/api/sitemap/news',
    '/api/sitemap/documents',
  ],
},
```

`/sitemap.xml` → [election.blogueurs.bj/sitemap.xml](https://election.blogueurs.bj/sitemap.xml)

Les pages `/candidats/**` (sans préfixe `[slugElection]`) sont **exclues** car ce sont des
redirects legacy vers `/[slugElection]/candidats/**`. Les pages `/carte-electorale/**` sont
incluses (voir `nuxt.config.ts` → `sitemap.exclude`).

→ Doc : [nuxtseo.com/docs/sitemap/getting-started/introduction](https://nuxtseo.com/docs/sitemap/getting-started/introduction)

---

## Endpoints sitemap dynamiques

| Fichier | Route | URLs générées |
|---|---|---|
| `server/api/sitemap/elections.get.ts` | `/api/sitemap/elections` | `/elections/[slug]`, `/[slug]/candidats`, carte électorale × (depts, communes, circos) |
| `server/api/sitemap/candidates.get.ts` | `/api/sitemap/candidates` | `/[electionSlug]/candidats/[listSlug]` + `/[listSlug]/[candidateSlug]` |
| `server/api/sitemap/news.get.ts` | `/api/sitemap/news` | `/actualites/[slug]` avec `lastmod` normalisé |
| `server/api/sitemap/documents.get.ts` | `/api/sitemap/documents` | `/documents/[slug]` |

### Cache

Chaque endpoint utilise `cachedHandler` (SWR Nitro) — **1 minute** pour tous :

```ts
{ maxAge: 60, staleMaxAge: -1 }
```

Pendant le `maxAge`, la réponse est servie depuis le cache. Après expiration Nitro revalide
en arrière-plan (Stale-While-Revalidate).

### Résilience

Tous les endpoints catchent les erreurs Directus et retournent `[]` plutôt que de
faire planter la génération du sitemap.

### Format des dates `lastmod`

Les dates Directus (`"2025-12-18T12:00:00"` sans timezone) sont normalisées en
`YYYY-MM-DD` (`.split("T")[0]`) pour respecter le format W3C obligatoire du sitemap.

---

## Routes statiques auto-découvertes

`@nuxtjs/sitemap` inclut automatiquement toutes les routes Nuxt statiques :

| Route | Incluse ? |
|---|---|
| `/` | ✅ |
| `/elections` | ✅ |
| `/actualites` | ✅ |
| `/documents` | ✅ |
| `/guide-electoral` | ✅ |
| `/pvs` | ✅ |
| `/signalements` | ✅ |
| `/confidentialite` | ✅ |
| `/mentions-legales` | ✅ |
| `/a-propos` | ✅ |
| `/maintenance` | ❌ exclu explicitement |
| `/candidats`, `/carte-electorale` | ❌ exclus (redirects legacy) |

---

## État des sous-modules `@nuxtjs/seo`

| Module | État | Notes |
|---|---|---|
| `nuxt-site-config` | ✅ Actif | `site.url`, `site.name`, `site.defaultLocale` configurés |
| `@nuxtjs/sitemap` | ✅ Actif | Sources dynamiques + routes statiques |
| `@nuxtjs/robots` | ✅ Actif | LLM autorisés, routes sensibles bloquées |
| `nuxt-seo-utils` | ✅ Actif | Canonical URLs auto via `site.url` |
| `nuxt-schema-org` | ✅ Actif | `WebSite` (app.vue) · `Event` (élections) · `Person` (candidats) · `NewsArticle` (actualités) |
| `nuxt-og-image` | ✅ Actif (v5) | Template `ElectionBenin` (Satori) — Twitter Card `summary_large_image` global |

---

## Pages avec `useSeoMeta`

Toutes les pages ont déjà `useSeoMeta({ title, description, ogTitle, ogDescription })`.
`nuxt-seo-utils` complète automatiquement les **canonical URLs** grâce à `site.url`.

→ Doc : [nuxtseo.com/docs/seo-utils/getting-started/introduction](https://nuxtseo.com/docs/seo-utils/getting-started/introduction)

---

## Schema.org configuré

### Comment ça fonctionne

`nuxt-schema-org` injecte un bloc **JSON-LD** dans le `<head>` de chaque page :

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Event",
  "name": "Élection Présidentielle 2026",
  "startDate": "2026-04-14"
}
</script>
```

Google lit ce JSON-LD pour créer des **résultats enrichis** (rich snippets) : encadrés
d'événements, fiches personnages, extraits d'articles. Les champs sont réactifs via des
getters (`() => value`) — le JSON-LD se met à jour automatiquement quand les données
Directus arrivent côté serveur.

### Mapping pages → types

| Page | Type Schema.org | Résultat Google attendu |
|---|---|---|
| `app/app.vue` | `WebSite` | Sitelinks search box |
| `elections/[slug].vue` | `Event` | Encadré événement avec date |
| `[slugCandidat].vue` | `Person` | Knowledge Panel candidat |
| `actualites/[slug].vue` | `NewsArticle` | Extrait article de presse |

### Valider

```bash
# Inspecter le JSON-LD en dev
curl http://localhost:3000/elections/election-presidentielle-benin-2026 | grep "application/ld+json" -A 20
```

- [schema.org/validator](https://validator.schema.org) — validation syntaxique complète
- [nuxtseo.com/tools/schema-validator](https://nuxtseo.com/tools/schema-validator)
- Google Rich Results Test : [search.google.com/test/rich-results](https://search.google.com/test/rich-results)

→ Guide : [nuxtseo.com/learn-seo/nuxt/mastering-meta/schema-org](https://nuxtseo.com/learn-seo/nuxt/mastering-meta/schema-org)
→ Doc module : [nuxtseo.com/docs/schema-org/getting-started/introduction](https://nuxtseo.com/docs/schema-org/getting-started/introduction)

---

## OG Image & Social Sharing configurés

### Comment ça fonctionne

`nuxt-og-image@5` enregistre un endpoint Nitro qui génère des images PNG à la volée :

```
GET /__og-image__/image.png?path=/elections/presidentielle-2026
```

`defineOgImageComponent('ElectionBenin', props)` injecte au SSR :

```html
<meta property="og:image" content="/__og-image__/image.png?path=/elections/..." />
<meta name="twitter:card" content="summary_large_image" />
```

Le template Vue `app/components/OgImage/ElectionBenin.vue` est rendu par **Satori**
(librairie de Vercel) qui convertit le VDOM Vue en SVG puis en PNG. Contraintes Satori :
inline styles uniquement, flexbox uniquement — pas de `grid`, `position: absolute`,
`transform`.

### Template `ElectionBenin`

Fond dégradé bleu nuit → bleu profond + bande drapeau Bénin (vert / jaune / rouge).
3 props : `title` (grand, taille adaptative), `label` (type de page), `meta` (info secondaire).

| Page | `label` | `title` | `meta` |
|---|---|---|---|
| `app/app.vue` (fallback) | `"Bénin 2026"` | `"Guide Électoral Bénin"` | — |
| `elections/[slug].vue` | type élection | nom + année | année |
| `[slugCandidat].vue` | rôle (Président…) | nom complet | coalition |
| `actualites/[slug].vue` | catégorie | titre article | date |
| `documents/[slug].vue` | type document | titre | date publication |

**Images Directus en priorité.** Quand une image est disponible dans le CMS, elle est
utilisée directement à la place du template Satori (URL Directus + transformation `?width=1200&height=630&fit=cover`) :

| Page | Champ image | Fallback si absent |
|---|---|---|
| `[slugCandidat].vue` | `candidate.photo` | Template `ElectionBenin` |
| `actualites/[slug].vue` | `article.cover_image` | Template `ElectionBenin` |
| `documents/[slug].vue` | `document.cover_image` | Template `ElectionBenin` |

### Prévisualiser en dev

```
# Structure : /__og-image__/image/{chemin-page}/og.png
http://localhost:3000/__og-image__/image/og.png                              # fallback global
http://localhost:3000/__og-image__/image/elections/presidentielle-2026/og.png
http://localhost:3000/__og-image__/image/actualites/mon-article/og.png

```

→ Guide : [nuxtseo.com/learn-seo/nuxt/mastering-meta/social-sharing](https://nuxtseo.com/learn-seo/nuxt/mastering-meta/social-sharing)
→ Doc module : [nuxtseo.com/docs/og-image/getting-started/introduction](https://nuxtseo.com/docs/og-image/getting-started/introduction)

---

## Prochaines étapes SEO

### 1. Google Search Console

1. Vérifier la propriété `https://election.blogueurs.bj`
2. Soumettre `https://election.blogueurs.bj/sitemap.xml`
3. Surveiller les erreurs d'indexation et les impressions

---

## Vérifier en production

```bash
curl https://election.blogueurs.bj/sitemap.xml
curl https://election.blogueurs.bj/robots.txt
```

Outils de validation :
- Sitemap : [nuxtseo.com/tools/xml-sitemap-validator](https://nuxtseo.com/tools/xml-sitemap-validator)
- Meta tags : [nuxtseo.com/tools/meta-tag-checker](https://nuxtseo.com/tools/meta-tag-checker)
- Schema.org : [nuxtseo.com/tools/schema-validator](https://nuxtseo.com/tools/schema-validator)
- Partage social : [nuxtseo.com/tools/social-share-debugger](https://nuxtseo.com/tools/social-share-debugger)

---

## Ressources

| Sujet | Lien |
|---|---|
| Guide SEO avec Nuxt | [nuxtseo.com/learn-seo/nuxt](https://nuxtseo.com/learn-seo/nuxt) |
| Schema.org avec Nuxt | [nuxtseo.com/learn-seo/nuxt/mastering-meta/schema-org](https://nuxtseo.com/learn-seo/nuxt/mastering-meta/schema-org) |
| Social Sharing avec Nuxt | [nuxtseo.com/learn-seo/nuxt/mastering-meta/social-sharing](https://nuxtseo.com/learn-seo/nuxt/mastering-meta/social-sharing) |
| `@nuxtjs/seo` (bundle) | [nuxtseo.com/docs/nuxt-seo/getting-started/introduction](https://nuxtseo.com/docs/nuxt-seo/getting-started/introduction) |
| `@nuxtjs/sitemap` | [nuxtseo.com/docs/sitemap/getting-started/introduction](https://nuxtseo.com/docs/sitemap/getting-started/introduction) |
| `@nuxtjs/robots` | [nuxtseo.com/docs/robots/getting-started/introduction](https://nuxtseo.com/docs/robots/getting-started/introduction) |
| `nuxt-og-image` | [nuxtseo.com/docs/og-image/getting-started/introduction](https://nuxtseo.com/docs/og-image/getting-started/introduction) |
| `nuxt-schema-org` | [nuxtseo.com/docs/schema-org/getting-started/introduction](https://nuxtseo.com/docs/schema-org/getting-started/introduction) |
| `nuxt-seo-utils` | [nuxtseo.com/docs/seo-utils/getting-started/introduction](https://nuxtseo.com/docs/seo-utils/getting-started/introduction) |
