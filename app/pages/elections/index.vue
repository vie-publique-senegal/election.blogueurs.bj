<template>
  <div class="py-16 px-4 sm:px-6 lg:px-8 mx-auto max-w-7xl space-y-12">
    <div class="flex flex-col items-center text-center space-y-3 max-w-3xl mx-auto">
      <h2 class="text-xs font-black uppercase tracking-[0.3em] text-primary">Élections</h2>
      <h1 class="text-3xl sm:text-5xl font-black text-gray-900 dark:text-white tracking-tighter text-balance uppercase">
        Calendrier <span class="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Électoral</span>
      </h1>
      <p class="text-base text-gray-500 font-medium leading-relaxed">Suivez l'organisation et les résultats des différents scrutins au Bénin.</p>
    </div>

    <div v-if="loading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
      <div v-for="n in 3" :key="n" class="h-60 rounded-3xl bg-gray-100 dark:bg-gray-800/10 animate-pulse" />
    </div>

    <div v-else-if="elections.length" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
      <UCard v-for="election in elections" :key="election.id" class="group overflow-hidden rounded-2xl bg-white dark:bg-gray-800/10 shadow-sm border border-gray-100 dark:border-gray-700 text-center p-6 transition-all hover:shadow-md hover:scale-[1.02]">
          <div class="flex flex-col items-center gap-5">
              <div class="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                 <UIcon :name="getElectionIcon(election.type)" class="h-7 w-7" />
              </div>
              <div class="space-y-1.5">
                 <span class="text-xs font-black text-primary uppercase tracking-[0.2em]">{{ election.year }}</span>
                 <h3 class="text-base font-black text-gray-900 dark:text-white uppercase tracking-tight">{{ election.name }}</h3>
              </div>
              <div v-if="election.status" class="px-3 py-1 bg-gray-100 dark:bg-gray-800/10 text-[9px] font-black uppercase tracking-widest text-gray-500 rounded-full border border-gray-200 dark:border-gray-700">
                  {{ translateStatus(election.status) }}
              </div>
              <UButton
                block
                color="primary"
                variant="solid"
                class="mt-2 rounded-xl py-2.5 font-black text-[10px] uppercase tracking-widest shadow-lg shadow-primary/20 transition-all hover:scale-105"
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
  title: 'Élections au Bénin — Calendrier électoral 2026',
  description: 'Consultez le calendrier des élections au Bénin : présidentielle, législatives, communales. Résultats, statistiques et documents officiels.',
  ogTitle: 'Calendrier électoral — Bénin 2026',
  ogDescription: 'Toutes les élections au Bénin : présidentielle, législatives et communales.',
  ogType: 'website',
});

defineOgImageComponent('ElectionBenin', {
  title: 'Calendrier Électoral — Bénin',
  label: 'Élections',
  meta: '2026',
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

const getElectionIcon = (type: string) => {
  const t = type?.toLowerCase() || '';
  if (t.includes('présidentielle')) return 'i-heroicons-user-circle';
  if (t.includes('législatives')) return 'i-heroicons-building-library';
  if (t.includes('communales')) return 'i-heroicons-map';
  return 'i-heroicons-ticket';
};
</script>
