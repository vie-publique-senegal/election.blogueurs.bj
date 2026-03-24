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
        <h1 class="text-2xl sm:text-3xl font-black tracking-tight mb-2">Circonscriptions</h1>
        <p class="text-green-100 text-sm max-w-3xl">
          Répartition des circonscriptions électorales LEI 2026.
        </p>
      </div>
    </div>

    <div class="max-w-7xl mx-auto px-4 py-8">
      <div v-if="pending" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div
          v-for="n in 6"
          :key="`circo-skeleton-${n}`"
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
        Impossible de charger les circonscriptions pour le moment.
      </div>

      <div
        v-else-if="!circonscriptions.length"
        class="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-5"
      >
        <div class="font-bold mb-1">Aucune circonscription disponible</div>
        <p class="text-sm">
          Les données LEI des circonscriptions ne sont pas encore publiées.
        </p>
      </div>

      <div v-else>
        <div class="mb-4 text-sm text-gray-600 dark:text-gray-300">
          {{ circonscriptions.length }} circonscriptions
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <NuxtLink
            v-for="circo in circonscriptions"
            :key="circo.id"
            :to="`/carte-electorale/circonscriptions/${circo.slug}`"
            class="bg-white dark:bg-gray-800 rounded-xl shadow-md p-4 hover:shadow-lg transition-all group"
          >
            <div class="flex items-start justify-between gap-3 mb-3">
              <h2 class="font-bold text-gray-900 dark:text-white group-hover:text-green-600 transition-colors">
                {{ circo.name }}
              </h2>
              <UIcon
                name="i-heroicons-arrow-right"
                class="w-4 h-4 text-gray-400 group-hover:text-green-600 transition-colors"
              />
            </div>

            <div class="grid grid-cols-2 gap-2 text-center mb-3">
              <div class="bg-gray-50 dark:bg-gray-700 rounded-lg py-2">
                <div class="text-sm font-bold text-gray-900 dark:text-white">
                  {{ circo.seats || 0 }}
                </div>
                <div class="text-[9px] text-gray-500 uppercase">Sièges</div>
              </div>
              <div class="bg-gray-50 dark:bg-gray-700 rounded-lg py-2">
                <div class="text-sm font-bold text-gray-900 dark:text-white">
                  {{ communesCountByCirco[circo.id] || 0 }}
                </div>
                <div class="text-[9px] text-gray-500 uppercase">Communes</div>
              </div>
            </div>

            <div class="space-y-1 text-xs text-gray-600 dark:text-gray-300">
              <div>
                <span class="font-bold">Département:</span>
                {{ circo.region || "-" }}
              </div>
            </div>
          </NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { LeiCommune, LeiCirconscription } from "~/composables/useLeiGeo";

const { fetchCirconscriptions, fetchCommunes } = useLeiGeo();

const breadcrumbLinks = [
  { label: 'Accueil', to: '/', icon: 'i-heroicons-home' },
  { label: 'Carte LEI', to: '/carte-electorale' },
  { label: 'Circonscriptions' },
];

const {
  data: circonscriptionsData,
  pending,
  error,
} = await fetchCirconscriptions();
const { data: communesData } = await fetchCommunes();

const circonscriptions = computed(() => {
  const data = (circonscriptionsData.value?.data || []) as LeiCirconscription[];
  return data.filter((item) => item.parent === null || item.parent === undefined);
});
const communes = computed(() => (communesData.value?.data || []) as LeiCommune[]);

const normalize = (value: string): string => {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
};

const fifteenthIds = computed(() => {
  return new Set(
    circonscriptions.value
      .filter((item) => normalize(item.name).includes("quinzieme"))
      .map((item) => item.id)
  );
});

const sixteenthIds = computed(() => {
  return new Set(
    circonscriptions.value
      .filter((item) => normalize(item.name).includes("seizieme"))
      .map((item) => item.id)
  );
});

const communesCountByCirco = computed<Record<number, number>>(() => {
  const stats: Record<number, number> = {};

  for (const circo of circonscriptions.value) {
    stats[circo.id] = 0;
  }

  for (const commune of communes.value) {
    const relation = commune.circonscription_lei;

    if (typeof relation === "number") {
      stats[relation] = (stats[relation] || 0) + 1;
      continue;
    }

    if (typeof relation === "object" && relation?.id) {
      stats[relation.id] = (stats[relation.id] || 0) + 1;
      continue;
    }

    const label = `${commune.nom} ${commune.slug}`.toLowerCase();
    if (label.includes("cotonou")) {
      for (const circoId of fifteenthIds.value) {
        stats[circoId] = (stats[circoId] || 0) + 1;
      }
      for (const circoId of sixteenthIds.value) {
        stats[circoId] = (stats[circoId] || 0) + 1;
      }
    }
  }

  return stats;
});

useSeoMeta({
  title: "Circonscriptions - Carte électorale LEI 2026",
  description:
    "Liste des circonscriptions électorales avec rattachements communaux LEI 2026 du Bénin",
});
</script>
