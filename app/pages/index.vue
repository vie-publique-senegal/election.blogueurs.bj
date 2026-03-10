<template>
  <div class="space-y-16 pb-24">
    <!-- Hero Section -->
    <CandidateHero />

    <!-- Summary Section -->
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div class="relative overflow-hidden rounded-2xl bg-primary/5 dark:bg-primary/10 border border-primary/10 dark:border-primary/20 p-5 sm:p-8 shadow-xl backdrop-blur-xl group">
        <!-- Floating shapes -->
        <div class="absolute -top-10 -right-10 h-24 w-24 bg-primary/10 rounded-full blur-3xl animate-pulse" />
        <div class="absolute -bottom-10 -left-10 h-20 w-20 bg-accent/20 rounded-full blur-2xl animate-pulse" />

        <div class="grid grid-cols-3 gap-4 divide-x divide-primary/10 relative z-10">
          <div v-for="stat in stats" :key="stat.label" class="flex flex-col items-center text-center space-y-2 p-3 hover:scale-105 transition-transform duration-500">
            <div class="flex h-9 w-9 items-center justify-center rounded-lg bg-white dark:bg-gray-800 shadow-lg border border-gray-100 dark:border-gray-700">
              <UIcon :name="stat.icon" class="h-4 w-4 text-primary" />
            </div>
            <div class="space-y-0.5">
              <span class="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-tighter">{{ stat.value }}</span>
              <p class="text-[9px] font-black uppercase tracking-[0.15em] text-primary leading-tight">{{ stat.label }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Featured Tickets (Candidates) -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      <div class="flex flex-col items-center text-center space-y-3 max-w-3xl mx-auto">
        <h2 class="text-xs font-black uppercase tracking-[0.3em] text-primary">Les Tickets Présidentiels</h2>
        <h3 class="text-2xl sm:text-4xl font-black text-gray-900 dark:text-white tracking-tighter text-balance">
          Découvrez les <span class="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">binômes</span> en lice
        </h3>
        <p class="text-sm text-gray-500 font-medium leading-relaxed">Parcourez les profils des binômes de candidats pour l'élection présidentielle.</p>
      </div>

      <div v-if="loadingCandidates" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
        <div v-for="n in 3" :key="n" class="h-[450px] rounded-3xl bg-gray-100 dark:bg-gray-800 animate-pulse" />
      </div>

      <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
        <CandidateCard
          v-for="ticket in featuredTickets"
          :key="ticket.list.id"
          :president="ticket.president"
          :vice-president="ticket.vicePresident"
          :list="ticket.list"
        />
      </div>
      
      <div class="flex justify-center pt-8">
        <UButton
          size="xl"
          color="gray"
          variant="outline"
          to="/candidats"
          class="rounded-full px-10 py-4 font-black text-xs uppercase tracking-[0.2em] hover:bg-primary/5 hover:border-primary transition-all duration-300"
        >
          Voir tous les candidats
          <UIcon name="i-heroicons-user-group" class="ml-2 h-5 w-5" />
        </UButton>
      </div>
    </section>

    <!-- Map Placeholder Section -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
       <ElectionMapPlaceholder />
    </section>

    <!-- Actualités & Documents -->
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-16">
        <!-- Actualités (Col 2/3) -->
        <div class="lg:col-span-2 space-y-10">
          <div class="flex items-end justify-between border-b pb-6 border-gray-100 dark:border-gray-800">
            <div class="space-y-4">
               <h2 class="text-xs font-black uppercase tracking-[0.3em] text-primary">Actualité</h2>
               <h3 class="text-2xl font-black text-gray-900 dark:text-white tracking-tighter">Dernières Nouvelles</h3>
            </div>
            <UButton
              variant="link"
              color="primary"
              to="/actualites"
              class="px-0 font-black uppercase tracking-widest text-[10px]"
            >
              Tout voir
              <UIcon name="i-heroicons-arrow-long-right" class="ml-2 h-4 w-4" />
            </UButton>
          </div>

          <div v-if="loadingNews" class="grid grid-cols-1 sm:grid-cols-2 gap-8">
            <div v-for="n in 2" :key="n" class="h-80 rounded-3xl bg-gray-100 dark:bg-gray-800 animate-pulse" />
          </div>
          
          <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-8">
            <NewsCard
              v-for="article in latestNews.slice(0, 4)"
              :key="article.id"
              :article="article"
            />
          </div>
        </div>

        <!-- Documents (Col 1/3) -->
        <div class="space-y-10">
          <div class="flex items-end justify-between border-b pb-6 border-gray-100 dark:border-gray-800">
            <div class="space-y-4">
               <h2 class="text-xs font-black uppercase tracking-[0.3em] text-accent">Documentation</h2>
               <h3 class="text-2xl font-black text-gray-900 dark:text-white tracking-tighter">Officiel</h3>
            </div>
            <UButton
              variant="link"
              color="gray"
              to="/documents"
              class="px-0 font-black uppercase tracking-widest text-[10px]"
            >
              Tout voir
            </UButton>
          </div>

          <div v-if="loadingDocs" class="space-y-6">
            <div v-for="n in 3" :key="n" class="h-28 rounded-2xl bg-gray-100 dark:bg-gray-800 animate-pulse" />
          </div>

          <div v-else class="space-y-6">
            <DocumentCard
              v-for="doc in latestDocs.slice(0, 5)"
              :key="doc.id"
              :document="doc"
            />
          </div>
          
          <!-- CTA Panel -->
          <div class="p-8 rounded-3xl bg-gradient-to-br from-gray-900 to-black text-white shadow-2xl relative overflow-hidden group">
            <div class="absolute -top-12 -right-12 h-32 w-32 bg-primary/20 rounded-full blur-3xl" />
            <h4 class="text-xl font-black tracking-tight leading-tight relative z-10 text-balance uppercase tracking-widest">Guide Électoral Complet (PDF)</h4>
            <p class="text-xs font-medium text-gray-400 mt-4 leading-relaxed uppercase tracking-wider">Téléchargez le kit complet de l'électeur béninois pour 2026.</p>
            <UButton
              block
              color="primary"
              variant="solid"
              class="mt-8 rounded-xl py-3 font-black text-xs uppercase tracking-[0.1em] shadow-lg shadow-primary/20 hover:scale-105"
            >
              Télécharger le kit
              <UIcon name="i-heroicons-arrow-down-tray" class="ml-2 h-4 w-4" />
            </UButton>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useDocuments } from '~/composables/useDocuments';
import { useElectionCandidates } from '~/composables/useElectionCandidates';
import { useNews } from '~/composables/useNews';

// Data Logic
const { presidentialTickets, loading: loadingCandidates } = useElectionCandidates();
const { articles: latestNews, loading: loadingNews } = useNews({ limit: 4 });
const { documents: latestDocs, loading: loadingDocs } = useDocuments({ limit: 5 });

const { data: statsData } = await useAsyncData('homepage-stats', () =>
  $fetch<{ news: number; documents: number; candidates: number }>('/api/stats')
);

const featuredTickets = computed(() => {
  return presidentialTickets.value.slice(0, 3);
});

const stats = computed(() => [
  {
    label: 'Tickets candidats',
    value: statsData.value?.candidates ? `${statsData.value.candidates}` : '—',
    icon: 'i-heroicons-user-group',
  },
  {
    label: 'Documents officiels',
    value: statsData.value?.documents ? `${statsData.value.documents}+` : '—',
    icon: 'i-heroicons-document-duplicate',
  },
  {
    label: 'Actualités',
    value: statsData.value?.news ? `${statsData.value.news}+` : '—',
    icon: 'i-heroicons-newspaper',
  },
]);

definePageMeta({
  layout: 'default'
});

useSeoMeta({
  title: 'Guide Électoral Bénin 2026 — Tout savoir sur la présidentielle',
  description: 'Plateforme citoyenne sur l\'élection présidentielle du Bénin 2026 : candidats, programme, actualités, documents officiels et carte électorale.',
  ogTitle: 'Élections Bénin 2026 — Guide Citoyen',
  ogDescription: 'Suivez la présidentielle béninoise 2026 : candidats, résultats, actualités et documents officiels.',
});
</script>
