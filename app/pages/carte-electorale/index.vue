<template>
  <div class="min-h-screen bg-gray-50 dark:bg-background">
    <div class="hidden sm:block mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-4">
      <UBreadcrumb
        :links="[
          { label: 'Accueil', to: '/', icon: 'i-heroicons-home' },
          { label: 'Carte LEI' },
        ]"
        class="text-xs"
      />
    </div>

    <div class="bg-gradient-to-r from-green-600 to-green-800 text-white py-8 px-4">
      <div class="max-w-7xl mx-auto">
        <h1 class="text-2xl sm:text-3xl font-black tracking-tight mb-2">
          Carte Électorale du Bénin
        </h1>
        <p class="text-green-100 text-sm max-w-2xl">
          Liste Électorale Informatisée (LEI) 2026 —
          répartition territoriale sur {{ departements.length }} départements,
          {{ communes.length }} communes et {{ circonscriptions.length }} circonscriptions.
        </p>
      </div>
    </div>

    <!-- Stats Cards -->
    <div class="max-w-7xl mx-auto px-4 -mt-4">
      <div
        v-if="pendingDepartements || pendingCommunes || pendingCirconscriptions"
        class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3"
      >
        <div
          v-for="n in 6"
          :key="`stats-skeleton-${n}`"
          class="bg-white dark:bg-gray-800/10 dark:backdrop-blur-md rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-4 animate-pulse"
        >
          <div class="h-6 bg-gray-200 dark:bg-gray-800/10 rounded w-1/2 mx-auto mb-2" />
          <div class="h-3 bg-gray-100 dark:bg-gray-800/10 rounded w-4/5 mx-auto" />
        </div>
      </div>

      <div
        v-else-if="statsError"
        class="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-6 text-center"
      >
        <UIcon name="i-heroicons-exclamation-circle" class="w-8 h-8 mx-auto mb-2 text-amber-500" />
        <div class="font-bold">Données temporairement indisponibles</div>
        <p class="text-xs mt-1 mb-4">Certaines statistiques n'ont pas pu être chargées.</p>
        <UButton size="xs" color="gray" variant="ghost" @click="refreshAll">Réessayer</UButton>
      </div>

      <div
        v-else-if="!hasStatsData"
        class="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-5"
      >
        <div class="font-bold mb-1">Aucune statistique LEI disponible</div>
        <p class="text-sm">
          Les donnees electorales ne sont pas encore publiees. Un etat vide est affiche en attendant.
        </p>
      </div>

      <div v-else class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        <NuxtLink
          :to="`${mapBasePath}/departements`"
          class="relative bg-white dark:bg-gray-800/10 dark:backdrop-blur-md rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-4 text-center hover:shadow-xl transition-all group"
        >
          <UIcon
            name="i-heroicons-arrow-right"
            class="absolute top-3 right-3 w-3.5 h-3.5 text-gray-300 dark:text-gray-500 group-hover:text-green-600 transition-colors"
          />
          <div class="text-2xl font-black text-gray-900 dark:text-white">{{ departements.length || 0 }}</div>
          <div class="text-[10px] text-gray-500 uppercase tracking-wider font-bold group-hover:text-green-600">
            Départements
          </div>
        </NuxtLink>
        <NuxtLink
          :to="`${mapBasePath}/communes`"
          class="relative bg-white dark:bg-gray-800/10 dark:backdrop-blur-md rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-4 text-center hover:shadow-xl transition-all group"
        >
          <UIcon
            name="i-heroicons-arrow-right"
            class="absolute top-3 right-3 w-3.5 h-3.5 text-gray-300 dark:text-gray-500 group-hover:text-green-600 transition-colors"
          />
          <div class="text-2xl font-black text-gray-900 dark:text-white">{{ communes.length || 0 }}</div>
          <div class="text-[10px] text-gray-500 uppercase tracking-wider font-bold group-hover:text-green-600">
            Communes
          </div>
        </NuxtLink>
        <NuxtLink
          :to="`${mapBasePath}/circonscriptions`"
          class="relative bg-white dark:bg-gray-800/10 dark:backdrop-blur-md rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-4 text-center hover:shadow-xl transition-all group"
        >
          <UIcon
            name="i-heroicons-arrow-right"
            class="absolute top-3 right-3 w-3.5 h-3.5 text-gray-300 dark:text-gray-500 group-hover:text-green-600 transition-colors"
          />
          <div class="text-2xl font-black text-gray-900 dark:text-white">{{ circonscriptions.length || 0 }}</div>
          <div class="text-[10px] text-gray-500 uppercase tracking-wider font-bold group-hover:text-green-600">
            Circonscriptions
          </div>
        </NuxtLink>
        <div class="bg-white dark:bg-gray-800/10 dark:backdrop-blur-md rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-4 text-center">
          <div class="text-2xl font-black text-gray-900 dark:text-white">{{ formatNumber(totalInscrits ?? 0) }}</div>
          <div class="text-[10px] text-gray-500 uppercase tracking-wider font-bold">Électeurs inscrits</div>
        </div>
        <div class="bg-white dark:bg-gray-800/10 dark:backdrop-blur-md rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-4 text-center">
          <div class="text-2xl font-black text-gray-900 dark:text-white">{{ formatNumber(totalBureaux ?? 0) }}</div>
          <div class="text-[10px] text-gray-500 uppercase tracking-wider font-bold">Bureaux de vote</div>
        </div>
        <div class="bg-white dark:bg-gray-800/10 dark:backdrop-blur-md rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-4 text-center">
          <div class="text-2xl font-black text-gray-900 dark:text-white">{{ (percentFemmesTotal || 0).toFixed(1) }}%</div>
          <div class="text-[10px] text-gray-500 uppercase tracking-wider font-bold">Femmes</div>
        </div>
      </div>
    </div>

    <div class="max-w-7xl mx-auto px-4 py-8">
      <div class="bg-white dark:bg-gray-800/10 rounded-2xl shadow-xl overflow-hidden border border-gray-200 dark:border-gray-700">
        <div class="p-4 border-b border-gray-100 dark:border-gray-700">
          <h2 class="text-sm font-black text-gray-900 dark:text-white uppercase tracking-wider">
            Carte interactive
          </h2>
          <p class="text-xs text-gray-500 mt-1">
            Cliquez sur un département pour voir ses communes, puis sur une commune pour afficher les détails.
          </p>
        </div>
        <div class="h-[600px]">
          <div
            v-if="pendingDepartements || pendingCommunes"
            class="h-full flex flex-col items-center justify-center text-center px-6 bg-gray-100 dark:bg-gray-800/10"
          >
            <UIcon name="i-heroicons-arrow-path" class="w-8 h-8 text-gray-400 animate-spin mb-2" />
            <p class="text-sm font-semibold text-gray-700 dark:text-gray-200">
              Chargement de la carte interactive
            </p>
            <p class="text-xs text-gray-500 mt-1">
              Les données LEI sont en cours de récupération.
            </p>
          </div>
          <div
            v-else-if="departementsError || communesError"
            class="h-full flex flex-col items-center justify-center text-center px-6 bg-gray-100 dark:bg-gray-800/10"
          >
            <UIcon name="i-heroicons-exclamation-triangle" class="w-8 h-8 text-amber-500 mb-2" />
            <p class="text-sm font-semibold text-gray-700 dark:text-gray-200">
              Carte indisponible pour le moment
            </p>
            <p class="text-xs text-gray-500 mt-1">
              Une erreur empêche le chargement des données géographiques LEI.
            </p>
          </div>
          <ClientOnly v-else>
            <LeiCarteBeninInteractive
              v-if="hasGeoData"
              :departements="departements"
              :communes="communes"
            />
            <div
              v-else
              class="h-full flex flex-col items-center justify-center text-center px-6 bg-gray-100 dark:bg-gray-800/10"
            >
              <UIcon name="i-heroicons-map" class="w-8 h-8 text-gray-400 mb-2" />
              <p class="text-sm font-semibold text-gray-700 dark:text-gray-200">
                Données insuffisantes pour afficher la carte
              </p>
              <p class="text-xs text-gray-500 mt-1">
                Vérifiez la publication des départements et communes LEI.
              </p>
            </div>
            <template #fallback>
              <div class="h-full flex items-center justify-center bg-gray-100 dark:bg-gray-800/10">
                <UIcon name="i-heroicons-arrow-path" class="w-8 h-8 text-gray-400 animate-spin" />
              </div>
            </template>
          </ClientOnly>
        </div>
      </div>
    </div>

    <!-- Départements List -->
    <div class="max-w-7xl mx-auto px-4 pb-16">
      <h2 class="text-sm font-black text-gray-900 dark:text-white uppercase tracking-wider mb-4">
        Les {{ departements.length }} départements
      </h2>
      <div
        v-if="pendingDepartements"
        class="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
      >
        <div
          v-for="n in 8"
          :key="`dept-list-skeleton-${n}`"
          class="bg-white dark:bg-gray-800/10 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 p-4 animate-pulse"
        >
          <div class="h-4 bg-gray-200 dark:bg-gray-800/10 rounded w-2/3 mb-4" />
          <div class="grid grid-cols-2 gap-2">
            <div class="h-14 bg-gray-100 dark:bg-gray-800/10 rounded-lg" />
            <div class="h-14 bg-gray-100 dark:bg-gray-800/10 rounded-lg" />
          </div>
        </div>
      </div>
      <div
        v-else-if="!departements.length"
        class="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-5"
      >
        <div class="font-bold mb-1">Aucun departement à afficher</div>
        <p class="text-sm">La liste sera disponible dés que les données LEI seront publiées.</p>
      </div>
      <div v-else class="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        <NuxtLink
          v-for="dept in departements"
          :key="dept.id"
          :to="`${mapBasePath}/departements/${dept.slug}`"
          class="bg-white dark:bg-gray-800/10 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all p-4 group"
        >
          <div class="flex items-center justify-between mb-3">
            <h3 class="font-bold text-gray-900 dark:text-white group-hover:text-green-600 transition-colors">
              {{ dept.nom }}
            </h3>
            <UIcon
              name="i-heroicons-arrow-right"
              class="w-4 h-4 text-gray-400 group-hover:text-green-600 transition-colors"
            />
          </div>
          <div class="grid grid-cols-2 gap-2 text-center">
            <div class="bg-gray-50 dark:bg-gray-800/10 rounded-lg py-2">
              <div class="text-sm font-bold text-gray-900 dark:text-white">
                {{ formatNumber(dept.inscrits) }}
              </div>
              <div class="text-[9px] text-gray-500 uppercase">Inscrits</div>
            </div>
            <div class="bg-gray-50 dark:bg-gray-800/10 rounded-lg py-2">
              <div class="text-sm font-bold text-gray-900 dark:text-white">
                {{ dept.nb_commune }}
              </div>
              <div class="text-[9px] text-gray-500 uppercase">Communes</div>
            </div>
          </div>
        </NuxtLink>
      </div>
    </div>

    <!-- Footer source -->
    <div class="text-center pb-8 text-xs text-gray-400">
      Source : Liste Électorale Informatisée (LEI) — CENA Bénin 2026
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute();
const { fetchDepartements, fetchCommunes, fetchCirconscriptions, formatNumber } = useLeiGeo();

const mapBasePath = computed(() => '/carte-electorale');

useSeoMeta({
  title: "Carte Électorale du Bénin — LEI 2026",
  description:
    "Explorez la carte interactive des électeurs inscrits au Bénin. 7 834 608 électeurs répartis sur 12 départements et 77 communes. Données LEI 2026.",
});

const {
  data: departementsData,
  pending: pendingDepartements,
  error: departementsError,
  refresh: refreshDepts
} = fetchDepartements();
const {
  data: communesData,
  pending: pendingCommunes,
  error: communesError,
  refresh: refreshCommunes
} = fetchCommunes();
const {
  data: circonscriptionsData,
  pending: pendingCirconscriptions,
  error: circonscriptionsError,
  refresh: refreshCircos
} = fetchCirconscriptions();

const refreshAll = () => {
  refreshDepts();
  refreshCommunes();
  refreshCircos();
};

const departements = computed(() => departementsData.value?.data || []);
const communes = computed(() => communesData.value?.data || []);
const circonscriptions = computed(() =>
  (circonscriptionsData.value?.data || []).filter((item) => item.parent === null || item.parent === undefined)
);

const hasGeoData = computed(() => departements.value.length > 0 && communes.value.length > 0);

const hasStatsData = computed(
  () =>
    departements.value.length > 0 ||
    communes.value.length > 0 ||
    circonscriptions.value.length > 0
);

const statsError = computed(
  () => !!departementsError.value || !!communesError.value || !!circonscriptionsError.value
);

const communeSearchQuery = ref("");

const filteredCommunes = computed(() => {
  const query = communeSearchQuery.value.trim().toLowerCase();
  if (!query) return [];
  return communes.value
    .filter((commune) => commune.nom.toLowerCase().includes(query))
    .slice(0, 12);
});

const totalInscrits = computed(() =>
  departements.value.reduce((sum, d) => sum + (d.inscrits ?? 0), 0)
);

const totalBureaux = computed(() =>
  departements.value.reduce((sum, d) => sum + (d.nb_pv ?? 0), 0)
);

const percentFemmesTotal = computed(() => {
  const totalHommes = departements.value.reduce((sum, d) => sum + (d.hommes ?? 0), 0);
  const totalFemmes = departements.value.reduce((sum, d) => sum + (d.femmes ?? 0), 0);
  const total = totalHommes + totalFemmes;
  return total > 0 ? (totalFemmes / total) * 100 : 0;
});
</script>
