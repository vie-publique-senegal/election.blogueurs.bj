<template>
  <div class="pb-24">
    <!-- Breadcrumb -->
    <div class="hidden md:block max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
      <UBreadcrumb
        :links="[
          { label: 'Accueil', to: '/', icon: 'i-heroicons-home' },
          { label: 'Élections', to: '/elections' },
          { label: election?.name || 'Élection' },
        ]"
        class="text-xs"
      />
    </div>

    <!-- Mobile back button -->
    <div class="md:hidden sticky top-0 z-40 border-b border-gray-100 bg-white/95 backdrop-blur-sm dark:border-gray-700 dark:bg-background/95">
      <div class="max-w-5xl mx-auto px-4 flex items-center gap-3 py-3">
        <button
          @click="$router.back()"
          class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-600 transition-colors hover:bg-gray-200 active:scale-95 dark:bg-gray-800/10 dark:text-gray-400"
          aria-label="Retour"
        >
          <UIcon name="i-heroicons-arrow-left" class="h-4 w-4" />
        </button>
        <p class="text-xs font-bold text-gray-900 dark:text-white truncate">{{ election?.name || 'Élection' }}</p>
      </div>
    </div>

    <div class="px-4 sm:px-6 lg:px-8 mx-auto max-w-5xl mt-6 sm:mt-8 space-y-10">
      <div v-if="pending" class="space-y-6">
      <div class="h-10 w-2/3 bg-gray-200 dark:bg-gray-800/10 animate-pulse rounded-xl" />
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div v-for="n in 4" :key="n" class="h-24 bg-gray-100 dark:bg-gray-800/10 animate-pulse rounded-2xl" />
      </div>
    </div>

    <template v-else-if="election">
      <!-- En-tête -->
      <div class="space-y-3">
        <div class="flex items-center gap-3 flex-wrap">
          <span class="px-3 py-1 bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest rounded-full">
            {{ election.year }}
          </span>
          <span class="px-3 py-1 bg-gray-100 dark:bg-gray-800/10 text-[10px] font-black uppercase tracking-widest text-gray-500 rounded-full border border-gray-200 dark:border-gray-700">
            {{ translateStatus(election.status) }}
          </span>
          <span v-if="election.type" class="px-3 py-1 bg-accent/10 text-accent text-[10px] font-black uppercase tracking-widest rounded-full">
            {{ translateType(election.type) }}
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
        <div v-if="election.election_date" class="flex items-start gap-4 p-5 bg-gray-50 dark:bg-background rounded-2xl border border-gray-100 dark:border-gray-700">
          <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <UIcon name="i-heroicons-calendar-days" class="h-5 w-5" />
          </div>
          <div>
            <p class="text-[9px] font-black uppercase tracking-widest text-gray-400">Date du scrutin</p>
            <p class="text-sm font-bold text-gray-900 dark:text-white mt-1">{{ formatDate(election.election_date) }}</p>
          </div>
        </div>

        <div v-if="election.election_date_round_2" class="flex items-start gap-4 p-5 bg-gray-50 dark:bg-background rounded-2xl border border-gray-100 dark:border-gray-700">
          <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
            <UIcon name="i-heroicons-calendar" class="h-5 w-5" />
          </div>
          <div>
            <p class="text-[9px] font-black uppercase tracking-widest text-gray-400">2ème tour</p>
            <p class="text-sm font-bold text-gray-900 dark:text-white mt-1">{{ formatDate(election.election_date_round_2) }}</p>
          </div>
        </div>

        <div v-if="election.campaign_start_date" class="flex items-start gap-4 p-5 bg-gray-50 dark:bg-background rounded-2xl border border-gray-100 dark:border-gray-700">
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

        <div v-if="election.registration_deadline" class="flex items-start gap-4 p-5 bg-gray-50 dark:bg-background rounded-2xl border border-gray-100 dark:border-gray-700">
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
      <ElectionStatsKPI v-if="hasStats && election" :election="election" />

      <!-- Résultats globaux -->
      <div v-if="hasResults" class="space-y-6">
        <div class="flex items-center justify-between">
          <h2 class="text-xs font-black uppercase tracking-[0.25em] text-gray-400">Résultats globaux</h2>
        </div>
        <ElectionResultsStats :tickets="tickets" />
      </div>
      <div v-else class="bg-gray-50/50 dark:bg-gray-800/10 p-8 rounded-3xl border border-dashed border-gray-200 dark:border-gray-700 text-center">
        <UIcon name="i-heroicons-chart-bar" class="h-10 w-10 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
        <p class="text-sm font-bold text-gray-500 dark:text-gray-400">
          Les résultats de cette élection ne sont pas encore disponibles
        </p>
      </div>

      <!-- Tickets candidats liés -->
      <div class="space-y-6">
        <div class="flex items-center justify-between">
          <h2 class="text-xs font-black uppercase tracking-[0.25em] text-gray-400">Tickets candidats</h2>
          <UButton variant="link" color="primary" :to="candidatesBasePath" class="px-0 text-[10px] font-black uppercase tracking-widest">
            Voir tous <UIcon name="i-heroicons-arrow-right" class="ml-1 h-3 w-3" />
          </UButton>
        </div>

        <div v-if="loadingCandidates" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div v-for="n in 3" :key="n" class="h-72 rounded-3xl bg-gray-100 dark:bg-gray-800/10 animate-pulse" />
        </div>

        <div v-else-if="tickets.length" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <CandidateCard
            v-for="ticket in tickets"
            :key="ticket.list.id"
            :president="ticket.president"
            :vice-president="ticket.vicePresident"
            :list="ticket.list"
            :election-slug="slug"
          />
        </div>

        <p v-else class="text-sm text-gray-400 font-bold uppercase tracking-widest py-8 text-center">
          Aucun ticket publié pour cette élection.
        </p>
      </div>
    </template>

    <div v-else class="text-center py-20 text-gray-500 font-bold uppercase tracking-widest bg-gray-50 dark:bg-background rounded-3xl">
      Élection introuvable
    </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useElectionCandidates } from '~/composables/useElectionCandidates';
import type { Election } from '~/composables/useElections';

const route = useRoute();
const slug = route.params.slug as string;
const candidatesBasePath = computed(() => `/${slug}/candidats`);

const { data: electionData, pending } = await useAsyncData(`election-${slug}`, () =>
  $fetch<{ data: Election }>(`/api/elections/${slug}`)
);

const election = computed(() => electionData.value?.data ?? null);

const electionId = computed(() => election.value?.id ? String(election.value.id) : '');
const { presidentialTickets, loading: loadingCandidates } = useElectionCandidates({ electionId });

const tickets = computed(() => presidentialTickets.value);
const hasResults = computed(() => tickets.value.some(t => t.list?.voix || t.list?.pourcentage));

const hasStats = computed(() =>
  !!(election.value?.registered_voters || election.value?.voters_count ||
     election.value?.null_ballots || election.value?.valid_votes ||
     election.value?.absolute_majority || election.value?.national_quotient ||
     election.value?.participation_rate)
);

const formatDate = (d?: string) => {
  if (!d) return '';
  return new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
};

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

const typeLabels: Record<string, string> = {
  presidential: 'Présidentielle',
  legislative: 'Législatives',
  communale: 'Communales/Locales',
};

const translateType = (type: string) => typeLabels[type] ?? type;

const electionTitle = computed(() => {
  const e = election.value
  if (!e) return ''
  const year = String(e.year)
  return e.name?.includes(year) ? e.name : `${e.name} ${year}`
})

useSchemaOrg([
  defineEvent({
    name: () => electionTitle.value || undefined,
    description: () => election.value?.description,
    startDate: () => election.value?.election_date,
    endDate: () => election.value?.election_date_round_2 || election.value?.election_date,
    eventStatus: 'https://schema.org/EventScheduled',
    location: {
      '@type': 'Place',
      name: 'Bénin',
      address: { '@type': 'PostalAddress', addressCountry: 'BJ' },
    },
  }),
  defineBreadcrumb({
    itemListElement: [
      { name: 'Accueil', item: '/' },
      { name: 'Élections', item: '/elections' },
      { name: () => electionTitle.value || 'Élection' },
    ],
  }),
])

useSeoMeta({
  title: () => electionTitle.value ? `${electionTitle.value} — Élections Bénin` : 'Élections Bénin',
  description: () => election.value?.description || `Détails de l'élection au Bénin.`,
  ogTitle: () => electionTitle.value,
  ogDescription: () => election.value?.description || `Calendrier, candidats et statistiques.`,
  ogType: 'website',
})

defineOgImageComponent('ElectionBenin', {
  title: () => electionTitle.value,
  label: () => election.value?.type || 'Élection',
  meta: () => election.value?.year ? `Bénin ${election.value.year}` : '',
})
</script>
