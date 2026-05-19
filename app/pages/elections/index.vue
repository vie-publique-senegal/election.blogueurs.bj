<template>
  <div class="py-16 px-4 sm:px-6 lg:px-8 mx-auto max-w-7xl space-y-12">
    <div class="flex flex-col items-center text-center space-y-3 max-w-3xl mx-auto">
      <h2 class="text-xs font-black uppercase tracking-[0.3em] text-primary">Élections</h2>
      <h1 class="text-3xl sm:text-5xl font-black text-gray-900 dark:text-white tracking-tighter text-balance uppercase">
        Les <span class="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Scrutins</span> au Bénin
      </h1>
      <p class="text-base text-gray-500 font-medium leading-relaxed">Suivez l'organisation et les résultats des différents scrutins au Bénin.</p>
    </div>

    <div v-if="loading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
      <div v-for="n in 3" :key="n" class="h-60 rounded-3xl bg-gray-100 dark:bg-gray-800/10 animate-pulse" />
    </div>

    <div v-else-if="elections.length" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
      <UCard
        v-for="election in elections"
        :key="election.id"
        class="group overflow-hidden rounded-2xl bg-white dark:bg-gray-800/10 shadow-sm border text-center p-6 transition-all hover:shadow-md hover:scale-[1.02]"
        :class="isUpcoming(election.status) ? 'border-primary/30 dark:border-primary/20' : 'border-gray-100 dark:border-gray-700'"
      >
          <div class="flex flex-col items-center gap-5">
              <div
                class="flex h-14 w-14 items-center justify-center rounded-2xl"
                :class="isUpcoming(election.status) ? 'bg-primary/10 text-primary' : 'bg-gray-100 dark:bg-gray-800/30 text-gray-500 dark:text-gray-400'"
              >
                 <UIcon :name="getElectionIcon(election.type)" class="h-7 w-7" />
              </div>
              <div class="space-y-1.5">
                 <span class="text-xs font-black uppercase tracking-[0.2em]" :class="isUpcoming(election.status) ? 'text-primary' : 'text-gray-500 dark:text-gray-400'">{{ election.year }}</span>
                 <h3 class="text-base font-black text-gray-900 dark:text-white uppercase tracking-tight">{{ election.name }}</h3>
              </div>
              <div
                v-if="election.status"
                class="px-3 py-1 text-[9px] font-black uppercase tracking-widest rounded-full border"
                :class="statusStyle(election.status)"
              >
                  {{ translateStatus(election.status) }}
              </div>
              <UButton
                block
                :color="isUpcoming(election.status) ? 'primary' : 'primary'"
                :variant="isUpcoming(election.status) ? 'solid' : 'soft'"
                class="mt-2 rounded-xl py-2.5 font-black text-[10px] uppercase tracking-widest transition-all hover:scale-105"
                :class="isUpcoming(election.status) ? 'shadow-lg shadow-primary/20' : ''"
                :to="`/elections/${election.slug || election.id}`"
              >
                Détails de l'élection
                <UIcon name="i-heroicons-arrow-right" class="ml-2 h-4 w-4" />
              </UButton>
          </div>
      </UCard>
    </div>

    <div v-else class="text-center py-20 text-gray-500 font-bold uppercase tracking-widest bg-gray-100/50 dark:bg-gray-800/10 rounded-3xl border border-dashed border-gray-300 dark:border-gray-700">Aucune élection trouvée</div>
  </div>
</template>

<script setup lang="ts">
import { useElections } from '~/composables/useElections';

const { elections, loading } = useElections();

useSeoMeta({
  title: 'Les Scrutins au Bénin — Élections passées et à venir',
  description: 'Consultez les élections au Bénin : présidentielle, législatives, communales. Résultats, statistiques et documents officiels.',
  ogTitle: 'Les Scrutins au Bénin',
  ogDescription: 'Toutes les élections au Bénin : présidentielle, législatives et communales.',
  ogType: 'website',
});

defineOgImageComponent('ElectionBenin', {
  title: 'Les Scrutins au Bénin',
  label: 'Élections',
  meta: 'election.blogueurs.bj',
})

useSchemaOrg([
  defineItemList({
    itemListElement: () => elections.value?.map((e: any, i: number) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: `${e.name} ${e.year}`,
      url: `/elections/${e.slug || e.id}`,
    })) ?? [],
  }),
])

const statusLabels: Record<string, string> = {
  draft: 'Brouillon',
  published: 'Publié',
  archived: 'Archivé',
  scheduled: 'Planifiée',
  registration: 'Inscriptions en cours',
  campaign: 'Campagne électorale',
  ongoing: 'En cours',
  completed: 'Terminée',
};

const translateStatus = (status: string) => statusLabels[status] ?? status;

const upcomingStatuses = new Set(['published', 'scheduled', 'registration', 'campaign', 'ongoing']);
const isUpcoming = (status: string) => upcomingStatuses.has(status);

const statusStyle = (status: string) => {
  if (status === 'ongoing') return 'bg-primary/10 text-primary border-primary/30';
  if (status === 'campaign') return 'bg-accent/10 text-accent border-accent/30';
  if (status === 'scheduled' || status === 'registration') return 'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800';
  if (status === 'completed' || status === 'archived') return 'bg-gray-50 dark:bg-gray-800/20 text-gray-400 dark:text-gray-500 border-gray-200 dark:border-gray-700';
  return 'bg-gray-100 dark:bg-gray-800/10 text-gray-500 border-gray-200 dark:border-gray-700';
};

const getElectionIcon = (type: string) => {
  const t = type?.toLowerCase() || '';
  if (t.includes('présidentielle')) return 'i-heroicons-hand-raised';
  if (t.includes('législatives')) return 'i-heroicons-building-library';
  if (t.includes('communales')) return 'i-heroicons-map-pin';
  return 'i-heroicons-clipboard-document-check';
};
</script>
