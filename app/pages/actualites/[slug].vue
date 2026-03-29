<template>
  <div class="min-h-screen bg-gray-50 pb-20 dark:bg-background">
    <!-- Breadcrumb -->
    <div class="hidden md:block max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
      <UBreadcrumb
        :links="[
          { label: 'Accueil', to: '/', icon: 'i-heroicons-home' },
          { label: 'Actualités', to: '/actualites' },
          { label: article?.title || 'Article' },
        ]"
        class="text-xs"
      />
    </div>

    <!-- Sticky Header Mobile -->
    <header class="sticky top-0 z-40 border-b border-gray-100 bg-white/95 backdrop-blur-sm dark:border-gray-700 dark:bg-background/95 md:relative md:border-0 md:bg-transparent md:backdrop-blur-none dark:md:bg-transparent">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center gap-3 py-3 md:hidden">
          <button
            @click="$router.back()"
            class="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white text-gray-600 shadow-sm ring-1 ring-gray-100 transition-all hover:bg-gray-50 hover:shadow active:scale-95 dark:bg-gray-800/50 dark:text-gray-300 dark:ring-gray-700/50"
            aria-label="Retour"
          >
            <UIcon name="i-heroicons-arrow-left" class="h-5 w-5" />
          </button>
          <div class="min-w-0 flex-1">
            <h1 v-if="article" class="line-clamp-2 text-xs font-semibold leading-tight text-gray-900 dark:text-white">{{ article.title }}</h1>
            <div v-else class="h-4 w-48 bg-gray-200 dark:bg-gray-800/10 animate-pulse rounded" />
            <p v-if="article" class="mt-0.5 text-[10px] text-gray-500">{{ formatDate(article.date_published) }}</p>
          </div>
        </div>
      </div>
    </header>

    <div class="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      <div v-if="loading" class="space-y-4">
        <div class="h-10 w-3/4 bg-gray-200 dark:bg-gray-800/10 animate-pulse rounded" />
        <div class="h-60 w-full bg-gray-200 dark:bg-gray-800/10 animate-pulse rounded" />
        <div class="space-y-2">
          <div class="h-4 w-full bg-gray-200 dark:bg-gray-800/10 animate-pulse rounded" />
          <div class="h-4 w-full bg-gray-200 dark:bg-gray-800/10 animate-pulse rounded" />
          <div class="h-4 w-2/3 bg-gray-200 dark:bg-gray-800/10 animate-pulse rounded" />
        </div>
      </div>

      <div v-else-if="article">
      <div class="space-y-4 mb-8">
        <div class="flex items-center gap-2">
           <span v-if="article.category?.name" class="px-2 py-0.5 bg-primary text-white text-[10px] font-bold uppercase rounded-full">{{ article.category.name }}</span>
           <span class="text-xs text-gray-500 font-bold uppercase tracking-widest">{{ formatDate(article.date_published) }}</span>
        </div>
        <h1 class="text-4xl font-black tracking-tight text-gray-900 dark:text-white sm:text-5xl leading-tight">
          {{ article.title }}
        </h1>
      </div>

      <div class="aspect-video w-full overflow-hidden rounded-3xl shadow-2xl mb-8">
        <CmsImage :src="article.cover_image" :alt="article.title" class="h-full w-full object-cover" />
      </div>

      <div class="prose prose-lg dark:prose-invert max-w-none prose-primary mb-8" v-html="processedContent" />

      <!-- Partage -->
      <div class="flex items-center gap-3 pt-6 border-t border-gray-200 dark:border-gray-700">
        <span class="text-xs font-bold text-gray-500 uppercase tracking-widest">Partager</span>
        <ShareButtons :title="article.title" />
      </div>

      <!-- Articles similaires -->
      <section v-if="relatedArticles.length > 0" class="mt-16 pt-12 border-t border-gray-200 dark:border-gray-700">
        <h2 class="mb-8 text-2xl font-bold text-gray-900 dark:text-white">
          Articles similaires
        </h2>
        <div class="flex overflow-x-auto gap-4 pb-4 sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:overflow-visible sm:pb-0 snap-x snap-mandatory hide-scrollbar">
          <NewsCard
            v-for="related in relatedArticles"
            :key="related.id"
            :article="related"
            class="snap-start shrink-0 w-[280px] sm:w-auto"
          />
        </div>
      </section>
    </div>

    <div v-else class="text-center py-20 text-gray-500 font-bold uppercase tracking-widest bg-gray-50 dark:bg-background rounded-3xl">
      Actualité introuvable
    </div>

    <ScrollToTopButton />
  </div>
  </div>
</template>

<script setup lang="ts">
import { useNews, useRelatedNews } from '~/composables/useNews';

const route = useRoute();
const { article, loading } = useNews({ id: route.params.slug as string });

const { articles: relatedArticles } = useRelatedNews(
  computed(() => article.value?.category?.slug),
  computed(() => article.value?.id),
  3
);

const formatDate = (dateString: string) => {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
};

useSchemaOrg([
  defineArticle({
    headline: () => article.value?.title,
    description: () => article.value?.description || article.value?.title,
    datePublished: () => article.value?.date_published,
    articleSection: () => article.value?.category?.name,
  }),
  defineBreadcrumb({
    itemListElement: [
      { name: 'Accueil', item: '/' },
      { name: 'Actualités', item: '/actualites' },
      { name: () => article.value?.title || 'Article' },
    ],
  }),
])

const { origin } = useRequestURL()

const processedContent = computed(() => {
  const html = article.value?.content
  if (!html) return ''
  // Reroute les images Directus (/assets/UUID) vers le proxy Nuxt (/cms/UUID)
  return html.replace(
    /src="(?:https?:\/\/[^"]*\/assets\/|\/assets\/)([^"?&]+)([^"]*)"/g,
    `src="${origin}/cms/$1$2"`
  )
})

useSeoMeta({
  title: () => article.value
    ? `${article.value.title} | Actualités — Élections Bénin 2026`
    : 'Actualités — Élections Bénin 2026',
  description: () => article.value?.description || article.value?.title || '',
  ogTitle: () => article.value?.title || '',
  ogDescription: () => article.value?.description || `Lire l'article complet sur les élections du Bénin.`,
  ogType: 'article',
  author: 'Guide Électoral Bénin',
})

defineOgImageComponent('ElectionBenin', {
  title: () => article.value?.title || '',
  label: () => article.value?.category?.name || 'Actualité',
  meta: () => article.value?.date_published?.split('T')[0],
})

useHead(
  () => {
    if (!article.value?.cover_image) return {}
    const slug = article.value.slug || 'article'
    const img = `${origin}/cms/${article.value.cover_image}/${slug}.jpg?width=1200&height=630&fit=cover&format=jpg`
    return {
      meta: [
        { property: 'og:image', content: img },
        { name: 'twitter:image', content: img },
        { name: 'twitter:image:src', content: img },
      ],
    }
  },
  { tagPriority: 'critical' }
)
</script>

<style scoped>
.hide-scrollbar::-webkit-scrollbar {
  display: none;
}
.hide-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style
