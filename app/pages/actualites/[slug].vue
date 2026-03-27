<template>
  <div class="py-12 px-4 sm:px-6 lg:px-8 mx-auto max-w-4xl space-y-8">
    <!-- Breadcrumb -->
    <div class="hidden md:block">
      <UBreadcrumb
        :links="[
          { label: 'Accueil', to: '/', icon: 'i-heroicons-home' },
          { label: 'Actualités', to: '/actualites' },
          { label: article?.title || 'Article' },
        ]"
        class="pt-2 text-xs"
      />
    </div>

    <!-- Mobile back button -->
    <div class="md:hidden">
      <button
        @click="$router.back()"
        class="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-100 text-gray-600 transition-colors hover:bg-gray-200 active:scale-95 dark:bg-gray-800/10 dark:text-gray-400"
        aria-label="Retour"
      >
        <UIcon name="i-heroicons-arrow-left" class="h-4 w-4" />
      </button>
    </div>

    <div v-if="loading" class="space-y-4">
      <div class="h-10 w-3/4 bg-gray-200 dark:bg-gray-800/10 animate-pulse rounded" />
      <div class="h-60 w-full bg-gray-200 dark:bg-gray-800/10 animate-pulse rounded" />
      <div class="space-y-2">
        <div class="h-4 w-full bg-gray-200 dark:bg-gray-800/10 animate-pulse rounded" />
        <div class="h-4 w-full bg-gray-200 dark:bg-gray-800/10 animate-pulse rounded" />
        <div class="h-4 w-2/3 bg-gray-200 dark:bg-gray-800/10 animate-pulse rounded" />
      </div>
    </div>

    <div v-else-if="article" class="space-y-8">
      <div class="space-y-4">
        <div class="flex items-center gap-2">
           <span v-if="article.category?.name" class="px-2 py-0.5 bg-primary text-white text-[10px] font-bold uppercase rounded-full">{{ article.category.name }}</span>
           <span class="text-xs text-gray-500 font-bold uppercase tracking-widest">{{ formatDate(article.date_published) }}</span>
        </div>
        <h1 class="text-4xl font-black tracking-tight text-gray-900 dark:text-white sm:text-5xl leading-tight">
          {{ article.title }}
        </h1>
      </div>

      <div class="aspect-video w-full overflow-hidden rounded-3xl shadow-2xl">
        <CmsImage :src="article.cover_image" :alt="article.title" class="h-full w-full object-cover" />
      </div>

      <div class="prose prose-lg dark:prose-invert max-w-none prose-primary" v-html="processedContent" />

      <!-- Partage -->
      <div class="flex items-center gap-3 pt-6 border-t border-gray-200 dark:border-gray-700">
        <span class="text-xs font-bold text-gray-500 uppercase tracking-widest">Partager</span>
        <ShareButtons :title="article.title" />
      </div>
    </div>

    <div v-else class="text-center py-20 text-gray-500 font-bold uppercase tracking-widest bg-gray-50 dark:bg-background rounded-3xl">
      Actualité introuvable
    </div>

    <ScrollToTopButton />
  </div>
</template>

<script setup lang="ts">
import { useNews } from '~/composables/useNews';

const route = useRoute();
const { article, loading } = useNews({ id: route.params.slug as string });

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
