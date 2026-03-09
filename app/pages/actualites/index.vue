<script setup lang="ts">
import { useNews } from '../../composables/news/useNews';

const appConfig = useAppConfig();
const countryName = appConfig.vpsnElections?.country?.name ?? 'Bénin';

useSeoMeta({
  title: `Actualités Électorales ${countryName}`,
  description: `Suivez toute l'actualité électorale du ${countryName} : résultats, campagnes, CENA, Cour Constitutionnelle.`,
});

const {
  articles,
  loading,
  error,
  searchQuery,
  selectedCategory,
  currentPage,
  totalPages,
  totalItems,
  paginatedNews,
  setSearchQuery,
  setSelectedCategory,
} = useNews({ syncUrl: true });

const formatNewsUrl = (article: { id: string; slug?: string; title?: string }) => {
  const slug =
    article.slug ||
    (article.title
      ? article.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
      : 'actualite');
  return `/actualites/${article.id}/${slug}`;
};

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' });
</script>

<template>
  <div class="container mx-auto px-4 max-w-6xl py-8">
    <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-6">Actualités</h1>

    <!-- Barre de recherche -->
    <UInput
      :model-value="searchQuery"
      placeholder="Rechercher une actualité..."
      icon="i-heroicons-magnifying-glass"
      class="mb-6 w-full"
      size="lg"
      @update:model-value="setSearchQuery"
    />

    <!-- Skeleton chargement -->
    <div v-if="loading" class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <div v-for="n in 6" :key="n" class="animate-pulse">
        <div class="aspect-[16/9] rounded-xl bg-gray-200 dark:bg-gray-700 mb-4"></div>
        <div class="space-y-2">
          <div class="h-4 w-24 rounded bg-gray-200 dark:bg-gray-700"></div>
          <div class="h-5 w-full rounded bg-gray-200 dark:bg-gray-700"></div>
          <div class="h-4 w-2/3 rounded bg-gray-200 dark:bg-gray-700"></div>
        </div>
      </div>
    </div>

    <!-- Erreur -->
    <UAlert
      v-else-if="error"
      icon="i-heroicons-exclamation-triangle"
      color="red"
      title="Erreur de chargement"
      description="Impossible de charger les actualités."
    />

    <!-- Vide -->
    <div
      v-else-if="!paginatedNews.length"
      class="py-16 text-center text-gray-400"
    >
      <UIcon name="i-heroicons-newspaper" class="mx-auto mb-4 h-12 w-12" />
      <p class="text-lg">Aucun article disponible</p>
    </div>

    <!-- Grille d'articles -->
    <div v-else>
      <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <NuxtLink
          v-for="article in paginatedNews"
          :key="article.id"
          :to="formatNewsUrl(article)"
          class="group overflow-hidden rounded-2xl border dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all"
        >
          <CmsImage
            :src="article.cover_image"
            :alt="article.title || 'Actualité'"
            fallback="/default-image-2.gif"
            class="h-48 w-full object-cover"
            loading="lazy"
          />
          <div class="p-4 space-y-2">
            <span
              v-if="article.category?.name"
              class="inline-block rounded-full bg-primary-50 dark:bg-primary-900/30 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-primary-600 dark:text-primary-400"
            >
              {{ article.category.name }}
            </span>
            <h2 class="line-clamp-2 font-semibold text-gray-900 dark:text-white group-hover:text-primary-600 transition-colors">
              {{ article.title }}
            </h2>
            <p class="text-xs text-gray-400">{{ formatDate(article.date_published) }}</p>
          </div>
        </NuxtLink>
      </div>

      <!-- Pagination -->
      <div v-if="totalPages > 1" class="mt-8 flex justify-center">
        <UPagination
          v-model="currentPage"
          :total="totalItems"
          :show-edges="true"
          :sibling-count="2"
        />
      </div>
    </div>
  </div>
</template>
