<template>
  <div class="space-y-10 pb-12">
    <!-- Hero Section -->
    <CandidateHero />

    <!-- Featured Tickets (Candidates) -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
      <div
        class="flex flex-col items-center text-center space-y-2 max-w-3xl mx-auto"
      >
        <h2 class="text-xs font-black uppercase tracking-[0.3em] text-primary">
          Les Tickets Présidentiels
        </h2>
        <h3
          class="text-xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-tighter text-balance"
        >
          Découvrez les
          <span
            class="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent"
            >binômes</span
          >
          en lice
        </h3>
        <p class="text-sm text-gray-500 font-medium leading-relaxed">
          Parcourez les profils des binômes de candidats pour l'élection
          présidentielle.
        </p>
      </div>

      <template v-if="loadingCandidates && featuredTickets.length === 0">
        <div class="flex overflow-x-auto sm:flex-wrap sm:justify-center sm:overflow-visible gap-6 pb-4 sm:pb-0 snap-x sm:snap-none [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] -mx-4 px-4 py-4 scroll-px-4 sm:mx-0 sm:px-0 sm:py-0">
          <div
            v-for="n in 3"
            :key="n"
            class="h-[320px] w-[280px] shrink-0 snap-start sm:w-[calc(50%-0.75rem)] sm:shrink lg:w-[calc(33.333%-1rem)] rounded-3xl bg-gray-50 dark:bg-gray-800/10 animate-pulse"
          />
        </div>
      </template>
      <div v-else-if="featuredTickets.length" class="flex overflow-x-auto sm:flex-wrap sm:justify-center sm:overflow-visible gap-6 pb-4 sm:pb-0 snap-x sm:snap-none [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] -mx-4 px-4 py-4 scroll-px-4 sm:mx-0 sm:px-0 sm:py-0">
        <CandidateCard
          v-for="ticket in featuredTickets"
          :key="ticket.list.id"
          :president="ticket.president"
          :vice-president="ticket.vicePresident"
          :list="ticket.list"
          :election-slug="defaultElectionSlug"
          class="w-[280px] shrink-0 snap-start sm:w-[calc(50%-0.75rem)] sm:shrink lg:w-[calc(33.333%-1rem)]"
        />
      </div>
      <div v-else class="text-center py-16 text-gray-500 font-bold uppercase tracking-widest bg-gray-100/50 dark:bg-gray-800/10 rounded-3xl border border-dashed border-gray-300 dark:border-gray-700">
        Aucun candidat n'a encore été publié pour ce scrutin.
      </div>
    </section>

    <!-- Carte électorale -->
    <section ref="mapSectionRef" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div
        class="flex flex-col items-center text-center space-y-2 max-w-3xl mx-auto mb-6"
      >
        <h2 class="text-xs font-black uppercase tracking-[0.3em] text-primary">
          Carte Électorale
        </h2>
        <h3
          class="text-xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-tighter text-balance"
        >
          Données par
          <span
            class="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent"
            >département</span
          >
        </h3>
      </div>
      <div
        class="h-[500px] sm:h-[600px] rounded-2xl overflow-hidden shadow-xl border border-gray-200 dark:border-gray-700"
      >
        <div v-if="pendingLeiMap" class="h-full flex flex-col items-center justify-center bg-gray-100 dark:bg-gray-800/10 text-center px-6">
          <div class="h-10 w-10 border-4 border-primary border-t-transparent rounded-full animate-spin mb-3" />
          <p class="text-sm font-semibold text-gray-700 dark:text-gray-200">Chargement de la carte électorale</p>
          <p class="text-xs text-gray-500 mt-1">Les données LEI sont en cours de récupération.</p>
        </div>
        <div v-else-if="leiMapError" class="h-full flex flex-col items-center justify-center bg-gray-100 dark:bg-gray-800/10 text-center px-6">
          <UIcon name="i-heroicons-exclamation-triangle" class="w-8 h-8 text-amber-500 mb-2" />
          <p class="text-sm font-semibold text-gray-700 dark:text-gray-200">Carte momentanément indisponible</p>
          <p class="text-xs text-gray-500 mt-1">Impossible de charger les données géographiques LEI.</p>
        </div>
        <div v-else-if="!hasLeiGeoData" class="h-full flex flex-col items-center justify-center bg-gray-100 dark:bg-gray-800/10 text-center px-6">
          <UIcon name="i-heroicons-map" class="w-8 h-8 text-gray-400 mb-2" />
          <p class="text-sm font-semibold text-gray-700 dark:text-gray-200">Aucune donnée cartographique disponible</p>
          <p class="text-xs text-gray-500 mt-1">La carte sera affichée dès publication des départements et communes LEI.</p>
        </div>
        <ClientOnly v-else>
          <LeiCarteBeninInteractive
            v-if="mapVisible"
            :departements="leiDepartements"
            :communes="leiCommunes"
            :minimal="true"
            :election-slug="defaultElectionSlug"
          />
          <div v-else class="h-full flex items-center justify-center bg-gray-100 dark:bg-gray-800/10">
            <UIcon name="i-heroicons-map" class="h-10 w-10 text-gray-300 dark:text-gray-600" />
          </div>
          <template #fallback>
            <div class="h-full flex items-center justify-center bg-gray-100 dark:bg-gray-800/10">
              <div class="h-10 w-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          </template>
        </ClientOnly>
      </div>
    </section>

    <!-- Dernières Nouvelles -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
      <div class="flex flex-col items-center text-center space-y-2 max-w-3xl mx-auto">
        <h2 class="text-xs font-black uppercase tracking-[0.3em] text-primary">
          Actualité
        </h2>
        <h3 class="text-xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-tighter text-balance">
          Dernières
          <span class="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Nouvelles</span>
        </h3>
      </div>

      <template v-if="loadingNews && latestNews.length === 0">
        <div class="flex overflow-x-auto sm:flex-wrap sm:justify-center sm:overflow-visible gap-6 pb-4 sm:pb-0 snap-x sm:snap-none [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] -mx-4 px-4 py-4 scroll-px-4 sm:mx-0 sm:px-0 sm:py-0">
          <div
            v-for="n in 3"
            :key="n"
            class="h-72 w-[280px] shrink-0 snap-start sm:w-[calc(50%-0.75rem)] sm:shrink lg:w-[calc(33.333%-1rem)] rounded-3xl bg-gray-50 dark:bg-gray-800/10 animate-pulse"
          />
        </div>
      </template>
      <div v-else-if="latestNews.length" class="flex overflow-x-auto sm:flex-wrap sm:justify-center sm:overflow-visible gap-6 pb-4 sm:pb-0 snap-x sm:snap-none [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] -mx-4 px-4 py-4 scroll-px-4 sm:mx-0 sm:px-0 sm:py-0">
        <NewsCard
          v-for="article in latestNews.slice(0, 3)"
          :key="article.id"
          :article="article"
          class="w-[280px] shrink-0 snap-start sm:w-[calc(50%-0.75rem)] sm:shrink lg:w-[calc(33.333%-1rem)]"
        />
      </div>
      <div v-else class="text-center py-16 text-gray-500 font-bold uppercase tracking-widest bg-gray-100/50 dark:bg-gray-800/10 rounded-3xl border border-dashed border-gray-300 dark:border-gray-700">
        Aucune actualité disponible pour le moment.
      </div>

      <div v-if="latestNews.length > 0" class="flex justify-center pt-4">
        <UButton
          size="xl"
          color="gray"
          variant="outline"
          to="/actualites"
          class="rounded-full px-10 py-4 font-black text-xs uppercase tracking-[0.2em] hover:bg-primary/5 hover:border-primary transition-all duration-300"
        >
          Tout voir
          <UIcon name="i-heroicons-arrow-long-right" class="ml-2 h-5 w-5" />
        </UButton>
      </div>
    </section>

    <!-- Documentation Officielle -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
      <div class="flex flex-col items-center text-center space-y-2 max-w-3xl mx-auto">
        <h2 class="text-xs font-black uppercase tracking-[0.3em] text-primary">
          Documentation Officielle
        </h2>
        <h3 class="text-xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-tighter">
          Textes et
          <span class="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">documents</span>
          de référence
        </h3>
      </div>

      <template v-if="loadingDocs && latestDocs.length === 0">
        <div class="flex overflow-x-auto sm:flex-wrap sm:justify-center sm:overflow-visible gap-6 pb-4 sm:pb-0 snap-x sm:snap-none [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] -mx-4 px-4 py-4 scroll-px-4 sm:mx-0 sm:px-0 sm:py-0">
          <div
            v-for="n in 3"
            :key="n"
            class="flex w-[260px] shrink-0 snap-start sm:w-[calc(50%-0.75rem)] sm:shrink lg:w-[calc(33.333%-1rem)] gap-3 rounded-xl bg-white p-2.5 shadow-sm dark:bg-gray-800/10 animate-pulse"
          >
            <div class="h-14 w-16 shrink-0 rounded-lg bg-gray-100 dark:bg-gray-800/10" />
            <div class="flex flex-1 flex-col justify-between py-0.5 space-y-2">
              <div class="h-3.5 w-full bg-gray-100 dark:bg-gray-800/10 rounded" />
              <div class="h-2.5 w-24 bg-gray-100 dark:bg-gray-800/10 rounded" />
            </div>
          </div>
        </div>
      </template>
      <div v-else-if="latestDocs.filter(d => d.type !== 'pv').length" class="flex overflow-x-auto sm:flex-wrap sm:justify-center sm:overflow-visible gap-6 pb-4 sm:pb-0 snap-x sm:snap-none [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] -mx-4 px-4 py-4 scroll-px-4 sm:mx-0 sm:px-0 sm:py-0">
        <NuxtLink
          v-for="doc in latestDocs.filter(d => d.type !== 'pv').slice(0, 3)"
          :key="doc.id"
          :to="`/documents/${doc.slug}`"
          class="w-[260px] shrink-0 snap-start sm:w-[calc(50%-0.75rem)] sm:shrink lg:w-[calc(33.333%-1rem)] group flex flex-col rounded-2xl bg-white shadow-sm ring-1 ring-gray-100 overflow-hidden transition-all active:scale-[0.98] hover:shadow-md dark:bg-gray-800/10 dark:ring-gray-600"
        >
          <div class="h-40 w-full overflow-hidden bg-gray-100 dark:bg-gray-800/10">
            <CmsImage
              v-if="doc.cover_image"
              :src="doc.cover_image"
              :alt="doc.title"
              class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              loading="lazy"
              sizes="400px"
            />
            <div v-else class="flex h-full w-full items-center justify-center">
              <UIcon
                name="i-heroicons-document-text"
                class="h-10 w-10 text-gray-300 dark:text-gray-600"
              />
            </div>
          </div>
          <div class="p-4 space-y-2">
            <span
              v-if="doc.type"
              class="inline-flex items-center rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-black uppercase tracking-[0.14em] text-accent"
            >
              {{ formatDocumentType(doc.type) }}
            </span>
            <h4 class="line-clamp-2 text-sm font-bold leading-snug text-gray-900 group-hover:text-primary dark:text-white">
              {{ doc.title }}
            </h4>
            <time
              v-if="doc.publish_date"
              :datetime="doc.publish_date"
              class="text-xs text-gray-400 dark:text-gray-500"
            >{{ formatDate(doc.publish_date) }}</time>
          </div>
        </NuxtLink>
      </div>
      <div v-else class="text-center py-16 text-gray-500 font-bold uppercase tracking-widest bg-gray-100/50 dark:bg-gray-800/10 rounded-3xl border border-dashed border-gray-300 dark:border-gray-700">
        Aucun document officiel disponible pour le moment.
      </div>

      <div v-if="latestDocs.filter(d => d.type !== 'pv').length > 0" class="flex justify-center pt-4">
        <UButton
          size="xl"
          color="gray"
          variant="outline"
          to="/documents"
          class="rounded-full px-10 py-4 font-black text-xs uppercase tracking-[0.2em] hover:bg-primary/5 hover:border-primary transition-all duration-300"
        >
          Tout voir
          <UIcon name="i-heroicons-arrow-long-right" class="ml-2 h-5 w-5" />
        </UButton>
      </div>
    </section>

    <!-- Signalement d'incidents -->
    <section v-if="isEnabled('incidents')" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="rounded-2xl border border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-900/10 p-4 sm:p-6 flex flex-col sm:flex-row items-center gap-4 sm:justify-between">
        <div class="flex items-center gap-3">
          <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-yellow-100 dark:bg-yellow-900/30">
            <UIcon name="i-heroicons-exclamation-triangle" class="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
          </div>
          <div>
            <h3 class="text-sm font-black text-gray-900 dark:text-white uppercase tracking-tight">Signaler un incident</h3>
            <p class="text-xs text-gray-600 dark:text-gray-400 mt-0.5">Contribuez à l'intégrité du processus électoral en signalant les irrégularités.</p>
          </div>
        </div>
        <UButton size="md" color="primary" icon="i-heroicons-exclamation-triangle" class="w-full sm:w-auto shrink-0 font-black uppercase tracking-widest text-white dark:text-white text-xs justify-center" @click="showIncidentModal = true">
          Signaler
        </UButton>
      </div>
    </section>

    <!-- Modal signalement -->
    <IncidentReportModal v-if="isEnabled('incidents')" v-model="showIncidentModal" />
  </div>
</template>

<script setup lang="ts">
import { useDocuments } from "~/composables/useDocuments";
import { useElectionCandidates } from "~/composables/useElectionCandidates";
import { useElections } from "~/composables/useElections";
import { useFeatureFlags } from "~/composables/useFeatureFlags";
import { useNews } from "~/composables/useNews";

// Data Logic
const { isEnabled } = useFeatureFlags();
const showIncidentModal = ref(false);
const { elections, refresh: refreshElections } = useElections();
const newsStore = useNews({ limit: 3, featured: true });
const docsStore = useDocuments({ limit: 3, featured: true });
const { fetchDepartements, fetchCommunes } = useLeiGeo();

// Lazy-loading de la carte (ne charge Leaflet qu'au scroll)
const { target: mapSectionRef, isVisible: mapVisible } = useLazyIntersection('300px 0px');

// Most recent election (sorted by -year), regardless of status
const mostRecentElection = computed(() => elections.value?.[0]);
const mostRecentElectionId = computed(() => mostRecentElection.value?.id ?? '');
const defaultElectionSlug = computed(() => mostRecentElection.value?.slug);

const candidatesStore = useElectionCandidates({ electionId: mostRecentElectionId });

// Extraction des données réactives
const { presidentialTickets, loading: loadingCandidates } = candidatesStore;
const { articles: latestNews, loading: loadingNews } = newsStore;
const { documents: latestDocs, loading: loadingDocs } = docsStore;

// LEI data
const {
  data: departementsData,
  pending: pendingLeiDepartements,
  error: leiDepartementsError,
} = await fetchDepartements();
const {
  data: communesData,
  pending: pendingLeiCommunes,
  error: leiCommunesError,
} = await fetchCommunes();

const leiDepartements = computed(() => departementsData.value?.data || []);
const leiCommunes = computed(() => communesData.value?.data || []);
const pendingLeiMap = computed(() => pendingLeiDepartements.value || pendingLeiCommunes.value);
const hasLeiGeoData = computed(() => leiDepartements.value.length > 0 && leiCommunes.value.length > 0);
const leiMapError = computed(() => !!leiDepartementsError.value || !!leiCommunesError.value);

// Await all data for SSR — elections first so mostRecentElectionId is set
if (refreshElections) await refreshElections();
await Promise.all([
  candidatesStore.refresh ? candidatesStore.refresh() : Promise.resolve(),
  newsStore.refresh ? newsStore.refresh() : Promise.resolve(),
  docsStore.refresh ? docsStore.refresh() : Promise.resolve(),
]);

const featuredTickets = computed(() => {
  return presidentialTickets.value.slice(0, 3);
});

const formatDate = (dateString: string) => {
  if (!dateString) return "";
  return new Date(dateString).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatDocumentType = (type: string) => {
  if (!type) return "";
  return type.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
};

definePageMeta({
  layout: "default",
});

useSeoMeta({
  title: "Guide Électoral Bénin 2026 — Tout savoir sur la présidentielle",
  description:
    "Plateforme citoyenne sur l'élection présidentielle du Bénin 2026 : candidats, programme, actualités, documents officiels et carte électorale.",
  ogTitle: "Élections Bénin 2026 — Guide Citoyen",
  ogDescription:
    "Suivez la présidentielle béninoise 2026 : candidats, résultats, actualités et documents officiels.",
  ogType: 'website',
});

defineOgImageComponent('ElectionBenin', {
  title: 'Guide Électoral Bénin 2026',
  label: 'Élection Présidentielle',
  meta: 'election.blogueurs.bj',
})

useSchemaOrg([
  defineEvent({
    name: () => {
      const e = mostRecentElection.value
      if (!e) return undefined
      const year = String(e.year)
      return e.name?.includes(year) ? e.name : `${e.name} ${year}`
    },
    description: () => mostRecentElection.value?.description,
    startDate: () => (mostRecentElection.value as any)?.election_date,
    endDate: () => (mostRecentElection.value as any)?.election_date_round_2 || (mostRecentElection.value as any)?.election_date,
    eventStatus: 'https://schema.org/EventScheduled',
    location: {
      '@type': 'Place',
      name: 'Bénin',
      address: { '@type': 'PostalAddress', addressCountry: 'BJ' },
    },
  }),
])
</script>
