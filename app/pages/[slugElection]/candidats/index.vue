<template>
  <div class="py-16 px-4 sm:px-6 lg:px-8 mx-auto max-w-7xl space-y-12">
    <div class="flex flex-col items-center text-center space-y-3 max-w-3xl mx-auto">
      <h2 class="text-xs font-black uppercase tracking-[0.3em] text-primary">Candidats</h2>
      <h1 class="text-3xl sm:text-5xl font-black text-gray-900 dark:text-white tracking-tighter text-balance uppercase leading-tight">
        Les <span class="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Protagonistes</span>
        <template v-if="election"> — {{ election.year }}</template>
      </h1>
      <p v-if="election" class="text-base text-gray-500 font-medium leading-relaxed">{{ election.name }}</p>
      <p v-else class="text-base text-gray-500 font-medium leading-relaxed">Découvrez les tickets présidentiels et les listes candidates aux élections.</p>
    </div>

    <div v-if="loading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
      <div v-for="n in 6" :key="n" class="h-[450px] rounded-3xl bg-gray-100 dark:bg-gray-800/10 animate-pulse" />
    </div>

    <div v-else-if="presidentialTickets.length" class="flex flex-wrap justify-center gap-6 mb-12">
      <CandidateCard
        v-for="ticket in presidentialTickets"
        :key="ticket.list.id"
        :president="ticket.president"
        :vice-president="ticket.vicePresident"
        :list="ticket.list"
        :election-slug="slugElection"
        class="w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]"
      />
    </div>

    <div v-else class="text-center py-20 text-gray-500 font-bold uppercase tracking-widest bg-gray-100/50 dark:bg-gray-800/10 rounded-3xl border border-dashed border-gray-300 dark:border-gray-700">Aucun candidat n'a encore été publié pour ce scrutin.</div>
  </div>
</template>

<script setup lang="ts">
import { useElectionCandidates } from '~/composables/useElectionCandidates';
import type { Election } from '~/composables/useElections';

const route = useRoute();
const slugElection = route.params.slugElection as string;

const { data: electionData } = await useAsyncData(`election-candidats-${slugElection}`, () =>
  $fetch<{ data: Election }>(`/api/elections/${slugElection}`)
);

const election = computed(() => electionData.value?.data ?? null);
const electionId = computed(() => election.value?.id ?? '');

const { presidentialTickets, loading } = useElectionCandidates({ electionId });

useSeoMeta({
  title: () => {
    const name = election.value?.name;
    const year = election.value?.year;
    return name
      ? `Candidats — ${name} ${year ?? ''} | Élections Bénin`
      : 'Candidats — Élections Bénin';
  },
  description: () => {
    const name = election.value?.name;
    return `Découvrez les tickets présidentiels candidats${name ? ` pour ${name}` : ''} : programme, biographie et profil de chaque binôme.`;
  },
  ogTitle: () => {
    const name = election.value?.name;
    return name ? `Tickets présidentiels — ${name}` : 'Tickets présidentiels — Élections Bénin';
  },
  ogDescription: () => {
    const name = election.value?.name;
    return `Comparez les programmes des candidats${name ? ` à ${name}` : ' à l\'élection présidentielle béninoise'}.`;
  },
})
</script>
