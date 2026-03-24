<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900">
    <div class="hidden sm:block mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-4">
      <UBreadcrumb
        :links="breadcrumbLinks"
        class="text-xs"
      />
    </div>

    <div class="bg-gradient-to-r from-green-600 to-green-800 text-white py-8 px-4">
      <div class="max-w-7xl mx-auto">
        <h1 class="text-2xl sm:text-3xl font-black tracking-tight mb-2">Communes</h1>
        <p class="text-green-100 text-sm max-w-3xl">
          Vue des communes avec rattachement en circonscription.
        </p>
      </div>
    </div>

    <div class="max-w-7xl mx-auto px-4 py-8">
      <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 p-4 sm:p-5 mb-6">
        <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 class="text-sm font-black text-gray-900 dark:text-white uppercase tracking-wider mb-1">
              Rechercher une commune
            </h2>
            <p class="text-xs text-gray-500">
              Saisissez le nom d'une commune.
            </p>
          </div>
          <UInput
            v-model="searchQuery"
            placeholder="Ex. Abomey, Cotonou, Parakou"
            icon="i-heroicons-magnifying-glass"
            size="lg"
            class="w-full sm:w-96"
          />
        </div>
      </div>

      <div v-if="pending" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        <div
          v-for="n in 8"
          :key="`commune-skeleton-${n}`"
          class="bg-white dark:bg-gray-800 rounded-xl shadow-md p-4 animate-pulse"
        >
          <div class="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3 mb-4" />
          <div class="h-12 bg-gray-100 dark:bg-gray-700 rounded-lg mb-3" />
          <div class="h-8 bg-gray-100 dark:bg-gray-700 rounded-lg" />
        </div>
      </div>

      <div
        v-else-if="error"
        class="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm"
      >
        Impossible de charger les communes pour le moment.
      </div>

      <div
        v-else-if="!communes.length"
        class="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-5"
      >
        <div class="font-bold mb-1">Aucune commune disponible</div>
        <p class="text-sm">
          Les donnees LEI des communes ne sont pas encore publiees.
        </p>
      </div>

      <div v-else>
        <div class="mb-4 text-sm text-gray-600 dark:text-gray-300">
          {{ filteredCommunes.length }} communes
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          <NuxtLink
            v-for="commune in filteredCommunes"
            :key="commune.id"
            :to="`/carte-electorale/communes/${commune.slug}`"
            class="bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-lg transition-all p-4 group"
          >
            <div class="flex items-center justify-between mb-3">
              <h2 class="font-bold text-gray-900 dark:text-white group-hover:text-green-600 transition-colors">
                {{ commune.nom }}
              </h2>
              <UIcon
                name="i-heroicons-arrow-right"
                class="w-4 h-4 text-gray-400 group-hover:text-green-600 transition-colors"
              />
            </div>

            <div class="grid grid-cols-2 gap-2 text-center mb-3">
              <div class="bg-gray-50 dark:bg-gray-700 rounded-lg py-2">
                <div class="text-sm font-bold text-gray-900 dark:text-white">
                  {{ formatNumber(commune.inscrits) }}
                </div>
                <div class="text-[9px] text-gray-500 uppercase">Inscrits</div>
              </div>
              <div class="bg-gray-50 dark:bg-gray-700 rounded-lg py-2">
                <div class="text-sm font-bold text-gray-900 dark:text-white">
                  {{ commune.nb_arrondissement }}
                </div>
                <div class="text-[9px] text-gray-500 uppercase">Arrondts</div>
              </div>
            </div>

            <div class="rounded-lg border border-gray-200 dark:border-gray-600 px-2 py-1.5 text-xs">
              <span class="font-bold text-gray-700 dark:text-gray-200 mr-1">Circonscription:</span>
              <span class="text-gray-600 dark:text-gray-300">{{ circonscriptionLabel(commune) }}</span>
            </div>
          </NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { LeiCirconscription, LeiCommune } from "~/composables/useLeiGeo";

const { fetchCommunes, fetchCirconscriptions, formatNumber } = useLeiGeo();

const breadcrumbLinks = [
  { label: 'Accueil', to: '/', icon: 'i-heroicons-home' },
  { label: 'Carte LEI', to: '/carte-electorale' },
  { label: 'Communes' },
];

const { data: communesData, pending, error } = await fetchCommunes();
const { data: circonscriptionsData } = await fetchCirconscriptions();

const communes = computed(() => communesData.value?.data || []);
const circonscriptions = computed(() => circonscriptionsData.value?.data || []);
const searchQuery = ref("");

const filteredCommunes = computed(() => {
  const query = searchQuery.value.trim().toLowerCase();
  if (!query) return communes.value;
  return communes.value.filter((commune) => commune.nom.toLowerCase().includes(query));
});

const circonscriptionsById = computed<Record<number, LeiCirconscription>>(() => {
  return circonscriptions.value.reduce((acc, item) => {
    acc[item.id] = item;
    return acc;
  }, {} as Record<number, LeiCirconscription>);
});

const isCotonouWithoutCirconscription = (commune: LeiCommune): boolean => {
  const label = `${commune.nom} ${commune.slug}`.toLowerCase();
  const hasCotonou = label.includes("cotonou");
  const hasCirconscription = !!commune.circonscription_lei;
  return hasCotonou && !hasCirconscription;
};

const circonscriptionLabel = (commune: LeiCommune): string => {
  if (isCotonouWithoutCirconscription(commune)) {
    return "15e (1er-6e arr.) et 16e (7e-13e arr.)";
  }

  const relation = commune.circonscription_lei;
  if (typeof relation === "object" && relation?.name) {
    return relation.name;
  }

  if (typeof relation === "number") {
    return circonscriptionsById.value[relation]?.name || `Circonscription #${relation}`;
  }

  return "Non renseignee";
};

useSeoMeta({
  title: "Communes - Carte électorale LEI 2026",
  description:
    "Liste des communes du Bénin avec leurs indicateurs LEI 2026 et leur rattachement en circonscription.",
});
</script>
