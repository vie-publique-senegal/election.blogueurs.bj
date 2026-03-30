<template>
  <div class="min-h-screen bg-gray-50 dark:bg-background">
    <div v-if="pending" class="flex items-center justify-center min-h-screen">
      <UIcon name="i-heroicons-arrow-path" class="w-8 h-8 text-primary animate-spin" />
    </div>

    <div
      v-else-if="error || !commune"
      class="flex flex-col items-center justify-center min-h-screen text-center px-4"
    >
      <UIcon name="i-heroicons-exclamation-circle" class="w-16 h-16 text-red-500 mb-4" />
      <h1 class="text-xl font-bold text-gray-900 dark:text-white mb-2">Commune introuvable</h1>
      <p class="text-gray-500 mb-4">La commune demandée n'existe pas dans la base LEI.</p>
      <NuxtLink :to="`${mapBasePath}/communes`" class="text-primary hover:underline font-medium">
        Retour aux communes
      </NuxtLink>
    </div>

    <template v-else>
      <div class="hidden sm:block mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-4">
        <UBreadcrumb
          :links="breadcrumbLinks"
          class="text-xs"
        />
      </div>

      <!-- Mobile back button -->
      <div class="sm:hidden sticky top-0 z-40 border-b border-gray-100 bg-white/95 backdrop-blur-sm dark:border-gray-700 dark:bg-background/95">
        <div class="max-w-7xl mx-auto px-4 flex items-center gap-3 py-3">
          <button
            @click="$router.back()"
            class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-600 transition-colors hover:bg-gray-200 active:scale-95 dark:bg-gray-800/10 dark:text-gray-400"
            aria-label="Retour"
          >
            <UIcon name="i-heroicons-arrow-left" class="h-4 w-4" />
          </button>
          <p class="text-xs font-bold text-gray-900 dark:text-white truncate">{{ commune.nom }}</p>
        </div>
      </div>

      <div class="bg-gradient-to-r from-green-600 to-green-800 text-white py-8 px-4">
        <div class="max-w-7xl mx-auto">
          <h1 class="text-2xl sm:text-3xl font-black tracking-tight mb-2">
            {{ commune.nom }}
          </h1>
          <p class="text-green-200 text-sm uppercase tracking-wider">
            LEI 2026
          </p>

          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
            <div class="bg-white/15 rounded-xl p-3 text-center">
              <div class="text-xl sm:text-2xl font-black">{{ formatNumber((commune?.inscrits ?? 0)) }}</div>
              <div class="text-[10px] text-green-200 uppercase tracking-wider">Inscrits</div>
            </div>
            <div class="bg-white/15 rounded-xl p-3 text-center">
              <div class="text-xl sm:text-2xl font-black">{{ (percentFemmes(commune) || 0).toFixed(1) }}%</div>
              <div class="text-[10px] text-green-200 uppercase tracking-wider">Femmes</div>
            </div>
            <div class="bg-white/15 rounded-xl p-3 text-center">
              <div class="text-xl sm:text-2xl font-black">{{ formatNumber((commune?.nb_pv ?? 0)) }}</div>
              <div class="text-[10px] text-green-200 uppercase tracking-wider">Postes de vote</div>
            </div>
            <div class="bg-white/15 rounded-xl p-3 text-center">
              <div class="text-xl sm:text-2xl font-black">{{ commune?.nb_arrondissement ?? 0 }}</div>
              <div class="text-[10px] text-green-200 uppercase tracking-wider">Arrondts</div>
            </div>
          </div>
        </div>
      </div>

      <div class="max-w-7xl mx-auto px-4 py-6">
        <div class="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          <UInput
            v-model="searchQuery"
            placeholder="Rechercher un arrondissement..."
            icon="i-heroicons-magnifying-glass"
            class="w-full sm:w-64 dark:bg-background"
            size="sm"
            variant="none"
            :ui="{ 
              base: 'dark:ring-1 dark:ring-gray-700 focus:ring-2 focus:ring-primary',
              rounded: 'rounded-xl'
            }"
          />
          <div class="flex items-center gap-4 text-sm flex-1 sm:justify-end">
            <span class="text-gray-500 whitespace-nowrap">% femmes min :</span>
            <USlider
              v-model="minFemmes"
              :min="0"
              :max="60"
              :step="1"
              class="w-32"
            />
            <span class="text-gray-900 dark:text-white font-black w-10 text-right">{{ minFemmes }}%</span>
          </div>
        </div>
      </div>

      <div class="max-w-7xl mx-auto px-4 pb-8">
        <div class="bg-white dark:bg-gray-800/10 rounded-2xl shadow-xl overflow-hidden">
          <div class="grid grid-cols-12 gap-2 px-4 py-3 bg-gray-50 dark:bg-gray-800/10 border-b border-gray-200 dark:border-gray-600 text-[10px] font-black text-gray-500 uppercase tracking-wider">
            <div class="col-span-5">Arrondissement</div>
            <div class="col-span-2 text-right cursor-pointer hover:text-gray-900" @click="toggleSort('inscrits')">
              Inscrits {{ sortIcon('inscrits') }}
            </div>
            <div class="col-span-2 text-right cursor-pointer hover:text-gray-900" @click="toggleSort('femmes')">
              % Femmes {{ sortIcon('femmes') }}
            </div>
            <div class="col-span-1 text-right cursor-pointer hover:text-gray-900" @click="toggleSort('nb_pv')">
              PV {{ sortIcon('nb_pv') }}
            </div>
            <div class="col-span-2 text-right cursor-pointer hover:text-gray-900" @click="toggleSort('nb_villages_quartiers')">
              Villages {{ sortIcon('nb_villages_quartiers') }}
            </div>
          </div>

          <div v-if="pendingArrondissements" class="p-8 text-center">
            <UIcon name="i-heroicons-arrow-path" class="w-6 h-6 text-gray-400 animate-spin" />
          </div>
          <div v-else-if="!filteredArrondissements.length" class="p-8 text-center text-gray-500">
            Aucun arrondissement trouvé
          </div>
          <div v-else>
            <template v-for="arr in filteredArrondissements" :key="arr.id">
              <!-- Ligne arrondissement -->
              <div
                class="grid grid-cols-12 gap-2 px-4 py-3 border-b border-gray-100 dark:border-gray-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors select-none"
                @click="toggleArrondissement(arr)"
              >
                <div class="col-span-5 font-medium text-gray-900 dark:text-white text-sm flex items-center gap-2">
                  <UIcon
                    :name="expandedSlug === arr.slug ? 'i-heroicons-chevron-down' : 'i-heroicons-chevron-right'"
                    class="w-4 h-4 text-gray-400 flex-shrink-0 transition-transform"
                  />
                  {{ arr.nom }}
                </div>
                <div class="col-span-2 text-right text-sm text-gray-700 dark:text-gray-300">{{ formatNumber((arr?.inscrits ?? 0)) }}</div>
                <div class="col-span-2 text-right text-sm text-gray-700 dark:text-gray-300">{{ (percentFemmes(arr) || 0).toFixed(1) }}%</div>
                <div class="col-span-1 text-right text-sm text-gray-700 dark:text-gray-300">{{ formatNumber((arr?.nb_pv ?? 0)) }}</div>
                <div class="col-span-2 text-right text-sm text-gray-700 dark:text-gray-300">{{ arr?.nb_villages_quartiers ?? 0 }}</div>
              </div>

              <!-- Accordion : villages / quartiers -->
              <div
                v-if="expandedSlug === arr.slug"
                class="bg-gray-50 dark:bg-background/50 border-b border-gray-200 dark:border-gray-700"
              >
                <div v-if="loadingVillages.has(arr.slug)" class="px-8 py-4 text-center">
                  <UIcon name="i-heroicons-arrow-path" class="w-5 h-5 text-gray-400 animate-spin" />
                </div>
                <div v-else-if="!villagesCache[arr.slug]?.length" class="px-8 py-4 text-center text-sm text-gray-500">
                  Aucun village / quartier trouvé
                </div>
                <div v-else class="px-8 py-2">
                  <div class="grid grid-cols-12 gap-2 text-[10px] font-black text-gray-400 uppercase tracking-wider py-2 border-b border-gray-200 dark:border-gray-700">
                    <div class="col-span-5">Village / Quartier</div>
                    <div class="col-span-2 text-right">Inscrits</div>
                    <div class="col-span-2 text-right">% Femmes</div>
                    <div class="col-span-2 text-right">PV</div>
                    <div class="col-span-1 text-right">CV</div>
                  </div>
                  <div
                    v-for="village in villagesCache[arr.slug]"
                    :key="village.id"
                    class="grid grid-cols-12 gap-2 py-2 border-b border-gray-100 dark:border-gray-700 last:border-b-0 text-sm"
                  >
                    <div class="col-span-5 text-gray-700 dark:text-gray-300 pl-2">{{ village?.nom ?? 'N/A' }}</div>
                    <div class="col-span-2 text-right text-gray-600 dark:text-gray-400">{{ formatNumber((village?.inscrits ?? 0)) }}</div>
                    <div class="col-span-2 text-right text-gray-600 dark:text-gray-400">{{ (percentFemmes(village) || 0).toFixed(1) }}%</div>
                    <div class="col-span-2 text-right text-gray-600 dark:text-gray-400">{{ formatNumber((village?.nb_pv ?? 0)) }}</div>
                    <div class="col-span-1 text-right text-gray-600 dark:text-gray-400">{{ village?.nb_cv ?? 0 }}</div>
                  </div>
                </div>
              </div>
            </template>
          </div>
        </div>

        <div class="text-center mt-6 text-xs text-gray-400">
          Source : LEI Benin 2026
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { LeiArrondissement } from "~/composables/useLeiGeo";

const route = useRoute();

const mapBasePath = computed(() => '/carte-electorale');
const slug = computed(() => route.params.slug as string);

const { fetchCommuneBySlug, fetchArrondissements, fetchVillages, percentFemmes, formatNumber } = useLeiGeo();

const { data: communeData, pending, error } = fetchCommuneBySlug(slug);
const commune = computed(() => communeData.value?.data);

const { data: arrondissementsData, pending: pendingArrondissements } = fetchArrondissements(slug.value);
const arrondissements = computed(() => (arrondissementsData.value?.data || []) as LeiArrondissement[]);

const breadcrumbLinks = computed(() => [
  { label: 'Accueil', to: '/', icon: 'i-heroicons-home' },
  { label: 'Carte LEI', to: mapBasePath.value },
  { label: 'Communes', to: `${mapBasePath.value}/communes` },
  { label: commune.value?.nom || 'Commune' },
]);

const expandedSlug = ref<string | null>(null);
const villagesCache = reactive<Record<string, LeiVillage[]>>({});
const loadingVillages = reactive(new Set<string>());

const toggleArrondissement = async (arr: LeiArrondissement) => {
  if (expandedSlug.value === arr.slug) {
    expandedSlug.value = null;
    return;
  }
  expandedSlug.value = arr.slug;
  if (!villagesCache[arr.slug]) {
    loadingVillages.add(arr.slug);
    try {
      villagesCache[arr.slug] = await fetchVillages(slug.value, arr.slug);
    } finally {
      loadingVillages.delete(arr.slug);
    }
  }
};

const searchQuery = ref('');
const minFemmes = ref(30);
const sortField = ref<'inscrits' | 'femmes' | 'nb_pv' | 'nb_villages_quartiers'>('inscrits');
const sortAsc = ref(false);

const filteredArrondissements = computed(() => {
  let result = arrondissements.value;

  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase();
    result = result.filter((a) => a.nom.toLowerCase().includes(q));
  }

  if (minFemmes.value > 0) {
    result = result.filter((a) => percentFemmes(a) >= minFemmes.value);
  }

  result = [...result].sort((a, b) => {
    let valA: number;
    let valB: number;
    if (sortField.value === 'femmes') {
      valA = percentFemmes(a);
      valB = percentFemmes(b);
    } else {
      valA = a[sortField.value];
      valB = b[sortField.value];
    }
    return sortAsc.value ? valA - valB : valB - valA;
  });

  return result;
});

const toggleSort = (field: typeof sortField.value) => {
  if (sortField.value === field) {
    sortAsc.value = !sortAsc.value;
  } else {
    sortField.value = field;
    sortAsc.value = false;
  }
};

const sortIcon = (field: typeof sortField.value) => {
  if (sortField.value !== field) return '';
  return sortAsc.value ? '↑' : '↓';
};

useSeoMeta({
  title: computed(() => (commune.value ? `${commune.value.nom} - LEI Benin 2026` : 'Commune')),
  description: computed(() =>
    commune.value
      ? `Commune de ${commune.value.nom} : ${formatNumber(commune.value.inscrits ?? 0)} inscrits sur les listes électorales (LEI Bénin 2026), ${commune.value.nb_arrondissement ?? 0} arrondissements.`
      : ''
  ),
  ogType: 'website',
});
</script>
