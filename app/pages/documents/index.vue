<template>
  <div class="py-16 px-4 sm:px-6 lg:px-8 mx-auto max-w-7xl space-y-12">
    <div class="flex flex-col items-center text-center space-y-3 max-w-3xl mx-auto">
      <h2 class="text-xs font-black uppercase tracking-[0.3em] text-accent">Documentation</h2>
      <h1 class="text-3xl sm:text-5xl font-black text-gray-900 dark:text-white tracking-tighter text-balance">
        Accédez aux <span class="text-transparent bg-clip-text bg-gradient-to-r from-accent to-primary">documents</span> officiels
      </h1>
      <p class="text-base text-gray-500 font-medium leading-relaxed">Consultez la bibliothèque des communiqués, rapports et guides électoraux.</p>
    </div>

    <div v-if="loading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
      <div v-for="n in 6" :key="n" class="h-40 rounded-3xl bg-gray-100 dark:bg-gray-800 animate-pulse" />
    </div>

    <div v-else-if="documents.length" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
      <DocumentCard
        v-for="doc in documents"
        :key="doc.id"
        :document="doc"
      />
    </div>

    <div v-else class="text-center py-20 text-gray-500 font-bold uppercase tracking-widest bg-gray-100/50 dark:bg-gray-800/10 rounded-3xl border border-dashed border-gray-300 dark:border-gray-700">Aucun document disponible</div>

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
import { useDocuments } from '~/composables/useDocuments';

const { documents, loading, currentPage, totalPages } = useDocuments();

useSeoMeta({
  title: 'Documents officiels — Élections Bénin 2026',
  description: 'Accédez aux communiqués, codes électoraux, rapports et guides officiels de l\'élection présidentielle du Bénin 2026.',
  ogTitle: 'Documents électoraux officiels — Bénin 2026',
  ogDescription: 'Bibliothèque complète des documents officiels de l\'élection présidentielle béninoise.',
});
</script>
