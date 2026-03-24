<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900">
    <div v-if="pending" class="flex items-center justify-center min-h-screen">
      <UIcon name="i-heroicons-arrow-path" class="w-8 h-8 text-primary animate-spin" />
    </div>

    <div
      v-else-if="error"
      class="flex flex-col items-center justify-center min-h-screen text-center px-4"
    >
      <UIcon name="i-heroicons-exclamation-circle" class="w-16 h-16 text-red-500 mb-4" />
      <h1 class="text-xl font-bold text-gray-900 dark:text-white mb-2">Commune introuvable</h1>
      <p class="text-gray-500 mb-4">La commune "{{ slug }}" n'existe pas dans la base LEI.</p>
      <NuxtLink to="/carte-electorale" class="text-primary hover:underline font-medium">
        Retour à la carte
      </NuxtLink>
    </div>

    <template v-else-if="commune">
      <div class="hidden sm:block mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-4">
        <UBreadcrumb
          :links="breadcrumbLinks"
          class="text-xs"
        />
      </div>

      <div class="bg-gradient-to-r from-green-600 to-green-800 text-white py-8 px-4">
        <div class="max-w-7xl mx-auto">
          <h1 class="text-2xl sm:text-3xl font-black tracking-tight mb-2">
            {{ communeTitle }}
          </h1>
          <p class="text-green-200 text-sm uppercase tracking-wider">
            {{ departementSubtitle }} — LEI 2026
          </p>

          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
            <div class="bg-white/15 rounded-xl p-3 text-center">
              <div class="text-xl sm:text-2xl font-black">{{ formatNumber(commune.inscrits) }}</div>
              <div class="text-[10px] text-green-200 uppercase tracking-wider">Inscrits</div>
            </div>
            <div class="bg-white/15 rounded-xl p-3 text-center">
              <div class="text-xl sm:text-2xl font-black">{{ percentFemmes(commune).toFixed(1) }}%</div>
              <div class="text-[10px] text-green-200 uppercase tracking-wider">Femmes</div>
            </div>
            <div class="bg-white/15 rounded-xl p-3 text-center">
              <div class="text-xl sm:text-2xl font-black">{{ formatNumber(commune.nb_pv) }}</div>
              <div class="text-[10px] text-green-200 uppercase tracking-wider">Postes de vote</div>
            </div>
            <div class="bg-white/15 rounded-xl p-3 text-center">
              <div class="text-xl sm:text-2xl font-black">{{ commune.nb_arrondissement }}</div>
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
            class="w-full sm:w-64"
            size="sm"
          />
          <div class="flex items-center gap-2 text-sm">
            <span class="text-gray-500">% femmes min :</span>
            <input
              v-model.number="minFemmes"
              type="range"
              min="0"
              max="60"
              step="5"
              class="w-24"
            />
            <span class="text-gray-900 dark:text-white font-bold w-10">{{ minFemmes }}%</span>
          </div>
        </div>
      </div>

      <div class="max-w-7xl mx-auto px-4 pb-8">
        <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden">
          <div class="grid grid-cols-12 gap-2 px-4 py-3 bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600 text-[10px] font-black text-gray-500 uppercase tracking-wider">
            <div class="col-span-4">Arrondissement</div>
            <div class="col-span-2 text-right cursor-pointer hover:text-gray-900" @click="toggleSort('inscrits')">
              Inscrits {{ sortIcon('inscrits') }}
            </div>
            <div class="col-span-2 text-right cursor-pointer hover:text-gray-900" @click="toggleSort('femmes')">
              % Femmes {{ sortIcon('femmes') }}
            </div>
            <div class="col-span-2 text-right cursor-pointer hover:text-gray-900" @click="toggleSort('nb_pv')">
              Bureaux {{ sortIcon('nb_pv') }}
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
            <div
              v-for="arr in filteredArrondissements"
              :key="arr.id"
              class="border-b border-gray-100 dark:border-gray-700 last:border-b-0"
            >
              <div
                class="grid grid-cols-12 gap-2 px-4 py-3 items-center cursor-pointer hover:bg-blue-50 dark:hover:bg-gray-700 transition-colors"
                @click="toggleExpand(arr.slug)"
              >
                <div class="col-span-4 flex items-center gap-2">
                  <UIcon
                    :name="expandedRows.has(arr.slug) ? 'i-heroicons-chevron-down' : 'i-heroicons-chevron-right'"
                    class="w-4 h-4 text-gray-400"
                  />
                  <span class="font-medium text-gray-900 dark:text-white text-sm">{{ arr.nom }}</span>
                </div>
                <div class="col-span-2 text-right text-sm text-gray-700 dark:text-gray-300">
                  {{ formatNumber(arr.inscrits) }}
                </div>
                <div class="col-span-2 text-right">
                  <div class="flex items-center justify-end gap-2">
                    <div class="w-10 h-1.5 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
                      <div
                        class="h-full bg-pink-500 rounded-full"
                        :style="{ width: `${percentFemmes(arr)}%` }"
                      />
                    </div>
                    <span class="text-sm text-gray-700 dark:text-gray-300">{{ percentFemmes(arr).toFixed(1) }}%</span>
                  </div>
                </div>
                <div class="col-span-2 text-right text-sm text-gray-700 dark:text-gray-300">
                  {{ formatNumber(arr.nb_pv) }}
                </div>
                <div class="col-span-2 text-right text-sm text-gray-700 dark:text-gray-300">
                  {{ arr.nb_villages_quartiers }}
                </div>
              </div>

              <Transition name="expand">
                <div
                  v-if="expandedRows.has(arr.slug)"
                  class="bg-blue-50/60 dark:bg-gray-700/50 px-4 py-3"
                >
                  <div v-if="loadingVillages.has(arr.slug)" class="text-center py-4">
                    <UIcon name="i-heroicons-arrow-path" class="w-5 h-5 text-gray-400 animate-spin" />
                  </div>
                  <div v-else-if="villagesCache[arr.slug]?.length">
                    <div class="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2 pl-6">
                      Villages / Quartiers ({{ villagesCache[arr.slug]?.length || 0 }})
                    </div>
                    <div class="space-y-1">
                      <div
                        v-for="village in villagesCache[arr.slug]"
                        :key="village.id"
                        class="grid grid-cols-12 gap-2 pl-6 py-1.5 text-xs text-gray-600 dark:text-gray-400"
                      >
                        <div class="col-span-4">{{ village.nom }}</div>
                        <div class="col-span-2 text-right">{{ formatNumber(village.inscrits) }}</div>
                        <div class="col-span-3 text-right">{{ formatNumber(village.hommes) }} H</div>
                        <div class="col-span-3 text-right">{{ formatNumber(village.femmes) }} F</div>
                      </div>
                    </div>
                  </div>
                  <div v-else class="text-center py-4 text-gray-500 text-sm">
                    Aucun village/quartier trouvé
                  </div>
                </div>
              </Transition>
            </div>
          </div>
        </div>

        <div class="text-center mt-6 text-xs text-gray-400">
          Source : LEI Bénin 2026 · {{ commune.nb_arrondissement }} arrondissements · {{ commune.nb_villages_quartiers }} villages/quartiers
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { LeiArrondissement, LeiDepartement, LeiVillage } from "~/composables/useLeiGeo";

const route = useRoute();
const slug = computed(() => route.params.slug as string);

const {
  fetchCommuneBySlug,
  fetchArrondissements,
  fetchDepartements,
  fetchVillages,
  percentFemmes,
  formatNumber,
} = useLeiGeo();

const { data: communeData, pending, error } = await fetchCommuneBySlug(slug);
const commune = computed(() => communeData.value?.data);

const { data: departementsData } = await fetchDepartements();
const departements = computed(() => (departementsData.value?.data || []) as LeiDepartement[]);

const { data: arrondissementsData, pending: pendingArrondissements } =
  await fetchArrondissements(slug.value);
const arrondissements = computed(
  () => (arrondissementsData.value?.data || []) as LeiArrondissement[]
);

const departementMap = computed<Record<string, string>>(() => {
  return departements.value.reduce((acc, item) => {
    acc[item.slug] = item.nom;
    return acc;
  }, {} as Record<string, string>);
});

const startsWithVowel = (value: string) => /^[aeiouyhàâéèêëîïôöùûü]/i.test(value);
const departmentArticle = (value: string) => {
  if (startsWithVowel(value)) return `de l'${value}`;
  if (["Borgou", "Couffo", "Littoral", "Mono", "Plateau", "Zou"].includes(value)) return `du ${value}`;
  if (["Collines"].includes(value)) return `des ${value}`;
  if (["Donga"].includes(value)) return `de la ${value}`;
  return `de ${value}`;
};

const departementNom = computed(() => {
  if (!commune.value) return commune.value?.departement_slug || "";
  return departementMap.value[commune.value.departement_slug] || commune.value.departement_slug;
});

const communeTitle = computed(() =>
  commune.value ? `Commune de ${commune.value.nom}` : "Commune"
);

const departementSubtitle = computed(() =>
  departementNom.value ? `Département ${departmentArticle(departementNom.value)}` : "Département"
);

const breadcrumbLinks = computed(() => [
  { label: 'Accueil', to: '/', icon: 'i-heroicons-home' },
  { label: 'Carte LEI', to: '/carte-electorale' },
  { label: 'Communes', to: '/carte-electorale/communes' },
  { label: commune.value?.nom || 'Commune' },
]);

useSeoMeta({
  title: computed(() =>
    commune.value ? `${communeTitle.value} — LEI Bénin 2026` : "Commune — LEI Bénin"
  ),
  description: computed(() =>
    commune.value
      ? `${formatNumber(commune.value.inscrits)} inscrits, ${commune.value.nb_arrondissement} arrondissements — Liste électorale 2026`
      : ""
  ),
});

const searchQuery = ref("");
const minFemmes = ref(0);
const sortField = ref<"inscrits" | "femmes" | "nb_pv" | "nb_villages_quartiers">("inscrits");
const sortAsc = ref(false);

const expandedRows = ref(new Set<string>());
const villagesCache = ref<Record<string, LeiVillage[]>>({});
const loadingVillages = ref(new Set<string>());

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
    let valA: number, valB: number;
    if (sortField.value === "femmes") {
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
  if (sortField.value !== field) return "";
  return sortAsc.value ? "↑" : "↓";
};

const toggleExpand = async (arrSlug: string) => {
  if (expandedRows.value.has(arrSlug)) {
    expandedRows.value.delete(arrSlug);
    return;
  }

  expandedRows.value.add(arrSlug);

  if (!villagesCache.value[arrSlug]) {
    loadingVillages.value.add(arrSlug);
    try {
      const villages = await fetchVillages(slug.value, arrSlug);
      villagesCache.value[arrSlug] = villages;
    } catch (e) {
      console.error("Erreur chargement villages:", e);
      villagesCache.value[arrSlug] = [];
    } finally {
      loadingVillages.value.delete(arrSlug);
    }
  }
};
</script>

<style scoped>
.expand-enter-active,
.expand-leave-active {
  transition: all 0.2s ease;
  overflow: hidden;
}

.expand-enter-from,
.expand-leave-to {
  opacity: 0;
  max-height: 0;
}

.expand-enter-to,
.expand-leave-from {
  opacity: 1;
  max-height: 500px;
}
</style>
