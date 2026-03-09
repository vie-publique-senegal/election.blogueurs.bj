<script setup lang="ts">
import { useNews } from '../../../composables/news/useNews';

const route = useRoute();
const { article, loading, error, refresh } = useNews({ id: route.params.id as string });

watch(() => route.params.id, () => refresh());

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' });

const pdfUrl = computed(() => {
  if (!article.value?.document?.file) return '';
  return useCmsFile(article.value.document.file);
});

useSeoMeta({
  title: computed(() => article.value?.title ?? 'Actualité'),
  description: computed(() =>
    article.value?.content?.replace(/<[^>]*>/g, '').substring(0, 160) ?? ''
  ),
});
</script>

<template>
  <div class="container mx-auto px-4 max-w-4xl py-8">
    <!-- Fil d'Ariane -->
    <nav class="mb-6 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
      <NuxtLink to="/" class="hover:text-primary-600 transition-colors">Accueil</NuxtLink>
      <UIcon name="i-heroicons-chevron-right" class="h-3.5 w-3.5" />
      <NuxtLink to="/actualites" class="hover:text-primary-600 transition-colors">Actualités</NuxtLink>
      <UIcon name="i-heroicons-chevron-right" class="h-3.5 w-3.5" />
      <span class="truncate font-medium text-gray-900 dark:text-white max-w-xs">{{ article?.title }}</span>
    </nav>

    <!-- Chargement -->
    <div v-if="loading" class="space-y-4">
      <div class="h-8 animate-pulse rounded bg-gray-200 dark:bg-gray-700"></div>
      <div class="h-64 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-700"></div>
      <div class="h-4 animate-pulse rounded bg-gray-200 dark:bg-gray-700"></div>
      <div class="h-4 w-3/4 animate-pulse rounded bg-gray-200 dark:bg-gray-700"></div>
    </div>

    <!-- Erreur -->
    <UAlert
      v-else-if="error"
      icon="i-heroicons-exclamation-triangle"
      color="red"
      title="Erreur"
      description="Impossible de charger l'article."
    />

    <!-- Article -->
    <article v-else-if="article" class="space-y-6">
      <header class="space-y-3">
        <span
          v-if="article.category?.name"
          class="inline-block rounded-full bg-primary-50 dark:bg-primary-900/30 px-3 py-1 text-xs font-bold uppercase tracking-widest text-primary-600 dark:text-primary-400"
        >
          {{ article.category.name }}
        </span>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white md:text-3xl">
          {{ article.title }}
        </h1>
        <div class="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
          <UIcon name="i-heroicons-calendar" class="h-4 w-4" />
          <time>{{ formatDate(article.date_published) }}</time>
        </div>
      </header>

      <!-- Image de couverture -->
      <figure v-if="article.cover_image">
        <CmsImage
          :src="article.cover_image"
          :alt="article.title"
          class="w-full rounded-2xl object-cover shadow-sm"
        />
      </figure>

      <!-- PDF -->
      <div v-if="article.document?.file">
        <a
          :href="pdfUrl"
          target="_blank"
          class="inline-flex items-center gap-2 rounded-lg border dark:border-gray-700 px-4 py-2 text-sm font-medium text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
        >
          <UIcon name="i-heroicons-arrow-down-tray" class="h-4 w-4" />
          Télécharger le PDF
        </a>
      </div>

      <!-- Contenu -->
      <div
        class="prose prose-sm max-w-none dark:prose-invert sm:prose prose-a:text-primary-600 prose-img:rounded-xl dark:prose-a:text-primary-400"
        v-html="article.content"
      />

      <!-- Retour -->
      <div class="pt-6 border-t dark:border-gray-800">
        <UButton to="/actualites" variant="ghost" color="gray" icon="i-heroicons-arrow-left" size="sm">
          Retour aux actualités
        </UButton>
      </div>
    </article>

    <!-- Non trouvé -->
    <div v-else class="py-16 text-center text-gray-400">
      <UIcon name="i-heroicons-document-magnifying-glass" class="mx-auto mb-4 h-12 w-12" />
      <p>Article introuvable</p>
    </div>
  </div>
</template>
