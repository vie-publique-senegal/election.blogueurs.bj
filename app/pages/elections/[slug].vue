<template>
  <div class="py-12 px-4 sm:px-6 lg:px-8 mx-auto max-w-5xl space-y-10">
    <!-- Breadcrumb -->
    <UBreadcrumb
      :links="[
        { label: 'Accueil', to: '/', icon: 'i-heroicons-home' },
        { label: 'Élections', to: '/elections' },
        { label: election?.name || 'Élection' },
      ]"
      class="pt-2 text-xs"
    />

    <div v-if="pending" class="space-y-6">
      <div class="h-10 w-2/3 bg-gray-200 dark:bg-gray-800 animate-pulse rounded-xl" />
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div v-for="n in 4" :key="n" class="h-24 bg-gray-100 dark:bg-gray-800 animate-pulse rounded-2xl" />
      </div>
    </div>

    <template v-else-if="election">
      <!-- En-tête -->
      <div class="space-y-3">
        <div class="flex items-center gap-3 flex-wrap">
          <span class="px-3 py-1 bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest rounded-full">
            {{ election.year }}
          </span>
          <span class="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-[10px] font-black uppercase tracking-widest text-gray-500 rounded-full border border-gray-200 dark:border-gray-700">
            {{ election.status }}
          </span>
          <span v-if="election.type" class="px-3 py-1 bg-accent/10 text-accent text-[10px] font-black uppercase tracking-widest rounded-full">
            {{ election.type }}
          </span>
        </div>
        <h1 class="text-2xl sm:text-4xl font-black text-gray-900 dark:text-white tracking-tighter uppercase">
          {{ election.name }}
        </h1>
        <p v-if="election.description" class="text-base text-gray-500 font-medium leading-relaxed max-w-3xl">
          {{ election.description }}
        </p>
      </div>

      <!-- Dates clés -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div v-if="election.election_date" class="flex items-start gap-4 p-5 bg-gray-50 dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800">
          <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <UIcon name="i-heroicons-calendar-days" class="h-5 w-5" />
          </div>
          <div>
            <p class="text-[9px] font-black uppercase tracking-widest text-gray-400">Date du scrutin</p>
            <p class="text-sm font-bold text-gray-900 dark:text-white mt-1">{{ formatDate(election.election_date) }}</p>
          </div>
        </div>

        <div v-if="election.election_date_round_2" class="flex items-start gap-4 p-5 bg-gray-50 dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800">
          <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
            <UIcon name="i-heroicons-calendar" class="h-5 w-5" />
          </div>
          <div>
            <p class="text-[9px] font-black uppercase tracking-widest text-gray-400">2ème tour</p>
            <p class="text-sm font-bold text-gray-900 dark:text-white mt-1">{{ formatDate(election.election_date_round_2) }}</p>
          </div>
        </div>

        <div v-if="election.campaign_start_date" class="flex items-start gap-4 p-5 bg-gray-50 dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800">
          <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <UIcon name="i-heroicons-megaphone" class="h-5 w-5" />
          </div>
          <div>
            <p class="text-[9px] font-black uppercase tracking-widest text-gray-400">Campagne</p>
            <p class="text-sm font-bold text-gray-900 dark:text-white mt-1">
              {{ formatDate(election.campaign_start_date) }} → {{ formatDate(election.campaign_end_date) }}
            </p>
          </div>
        </div>

        <div v-if="election.registration_deadline" class="flex items-start gap-4 p-5 bg-gray-50 dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800">
          <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 dark:bg-orange-900/20 text-orange-500">
            <UIcon name="i-heroicons-clock" class="h-5 w-5" />
          </div>
          <div>
            <p class="text-[9px] font-black uppercase tracking-widest text-gray-400">Dépôt candidatures</p>
            <p class="text-sm font-bold text-gray-900 dark:text-white mt-1">{{ formatDate(election.registration_deadline) }}</p>
          </div>
        </div>
      </div>

      <!-- Statistiques électorales -->
      <div v-if="hasStats" class="space-y-4">
        <h2 class="text-xs font-black uppercase tracking-[0.25em] text-gray-400">Statistiques</h2>
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          <div v-if="election.registered_voters" class="p-5 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm text-center">
            <p class="text-2xl font-black text-gray-900 dark:text-white tracking-tighter">{{ formatNumber(election.registered_voters) }}</p>
            <p class="text-[9px] font-black uppercase tracking-widest text-gray-400 mt-1">Inscrits</p>
          </div>
          <div v-if="election.voters_count" class="p-5 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm text-center">
            <p class="text-2xl font-black text-gray-900 dark:text-white tracking-tighter">{{ formatNumber(election.voters_count) }}</p>
            <p class="text-[9px] font-black uppercase tracking-widest text-gray-400 mt-1">Votants</p>
          </div>
          <div v-if="election.valid_votes" class="p-5 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm text-center">
            <p class="text-2xl font-black text-gray-900 dark:text-white tracking-tighter">{{ formatNumber(election.valid_votes) }}</p>
            <p class="text-[9px] font-black uppercase tracking-widest text-gray-400 mt-1">Suffrages valides</p>
          </div>
          <div v-if="election.participation_rate" class="p-5 bg-primary/5 dark:bg-primary/10 rounded-2xl border border-primary/10 text-center">
            <p class="text-2xl font-black text-primary tracking-tighter">{{ election.participation_rate.toFixed(1) }}%</p>
            <p class="text-[9px] font-black uppercase tracking-widest text-primary/70 mt-1">Participation</p>
          </div>
        </div>
      </div>

      <!-- Tickets candidats liés -->
      <div class="space-y-6">
        <div class="flex items-center justify-between">
          <h2 class="text-xs font-black uppercase tracking-[0.25em] text-gray-400">Tickets candidats</h2>
          <UButton variant="link" color="primary" to="/candidats" class="px-0 text-[10px] font-black uppercase tracking-widest">
            Voir tous <UIcon name="i-heroicons-arrow-right" class="ml-1 h-3 w-3" />
          </UButton>
        </div>

        <div v-if="loadingCandidates" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div v-for="n in 3" :key="n" class="h-72 rounded-3xl bg-gray-100 dark:bg-gray-800 animate-pulse" />
        </div>

        <div v-else-if="tickets.length" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <CandidateCard
            v-for="ticket in tickets"
            :key="ticket.list.id"
            :president="ticket.president"
            :vice-president="ticket.vicePresident"
            :list="ticket.list"
          />
        </div>

        <p v-else class="text-sm text-gray-400 font-bold uppercase tracking-widest py-8 text-center">
          Aucun ticket publié pour cette élection.
        </p>
      </div>
    </template>

    <div v-else class="text-center py-20 text-gray-500 font-bold uppercase tracking-widest bg-gray-50 dark:bg-gray-900 rounded-3xl">
      Élection introuvable
    </div>
  </div>
</template>

<script setup lang="ts">
import { useElectionCandidates } from '~/composables/useElectionCandidates';
import type { Election } from '~/composables/useElections';

const route = useRoute();
const slug = route.params.slug as string;

const { data: electionData, pending } = await useAsyncData(`election-${slug}`, () =>
  $fetch<{ data: Election }>(`/api/elections/${slug}`)
);

const election = computed(() => electionData.value?.data ?? null);

const { presidentialTickets, loading: loadingCandidates } = useElectionCandidates(
  election.value?.id ? { electionId: String(election.value.id) } : {}
);

const tickets = computed(() => presidentialTickets.value);

const hasStats = computed(() =>
  !!(election.value?.registered_voters || election.value?.voters_count ||
     election.value?.valid_votes || election.value?.participation_rate)
);

const formatDate = (d?: string) => {
  if (!d) return '';
  return new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
};

const formatNumber = (n?: number) => {
  if (!n) return '';
  return new Intl.NumberFormat('fr-FR').format(n);
};

watchEffect(() => {
  if (!election.value) return;
  useSeoMeta({
    title: `${election.value.name} ${election.value.year} — Élections Bénin`,
    description: election.value.description || `Détails de l'élection ${election.value.name} au Bénin.`,
    ogTitle: `${election.value.name} ${election.value.year}`,
    ogDescription: election.value.description || `Calendrier, candidats et statistiques de l'${election.value.name}.`,
  });
});
</script>
