<template>
  <div class="py-16 px-4 sm:px-6 lg:px-8 mx-auto max-w-7xl space-y-12">
    <div class="flex flex-col items-center text-center space-y-3 max-w-3xl mx-auto">
      <h2 class="text-xs font-black uppercase tracking-[0.3em] text-primary">Actualité</h2>
      <h1 class="text-3xl sm:text-5xl font-black text-gray-900 dark:text-white tracking-tighter text-balance">
        L'essentiel de l'<span class="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">information</span> électorale
      </h1>
      <p class="text-base text-gray-500 font-medium leading-relaxed">Suivez en temps réel les développements majeurs du processus électoral au Bénin.</p>
    </div>

    <div v-if="loading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
      <div v-for="n in 6" :key="n" class="h-80 rounded-3xl bg-gray-100 dark:bg-gray-800 animate-pulse" />
    </div>

    <div v-else-if="articles.length" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
      <NewsCard
        v-for="article in articles"
        :key="article.id"
        :article="article"
      />
    </div>

    <div v-else class="text-center py-20 text-gray-500 font-bold uppercase tracking-widest bg-gray-50 dark:bg-gray-900 rounded-3xl">Aucune actualité trouvée</div>

    <div class="flex justify-center mt-12">
        <UPagination
          v-if="totalPages > 1"
          v-model="currentPage"
          :total="totalPages"
          :page-count="1"
          class="rounded-full shadow-lg"
        />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useNews } from '~/composables/useNews';

const { articles, loading, currentPage, totalPages } = useNews();

useSeoMeta({
  title: 'Actualités électorales — Élections Bénin 2026',
  description: 'Suivez en temps réel l\'actualité de l\'élection présidentielle du Bénin 2026 : campagne, résultats, communiqués officiels.',
  ogTitle: 'Actualités électorales — Élections Bénin 2026',
  ogDescription: 'Toute l\'information sur l\'élection présidentielle béninoise de 2026.',
});
</script>
