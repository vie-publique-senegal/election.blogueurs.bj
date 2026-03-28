<template>
  <div class="min-h-screen bg-gray-50 dark:bg-background">
    <div class="hidden sm:block mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-4">
      <UBreadcrumb
        :links="[
          { label: 'Accueil', to: '/', icon: 'i-heroicons-home' },
          { label: 'Carte LEI', to: mapBasePath },
          { label: 'Départements' },
        ]"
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
        <p class="text-xs font-bold text-gray-900 dark:text-white truncate">Départements</p>
      </div>
    </div>

    <div class="bg-gradient-to-r from-green-600 to-green-800 text-white py-8 px-4">
      <div class="max-w-7xl mx-auto">
        <h1 class="text-2xl sm:text-3xl font-black tracking-tight mb-2">Départements</h1>
        <p class="text-green-100 text-sm max-w-2xl">
          Vue détaillée des départements avec les principaux indicateurs LEI 2026.
        </p>
      </div>
    </div>

    <div class="max-w-7xl mx-auto px-4 py-8">
      <div v-if="pending" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        <div
          v-for="n in 8"
          :key="`dept-skeleton-${n}`"
          class="bg-white dark:bg-gray-800/10 rounded-xl shadow-md p-4 animate-pulse"
        >
          <div class="h-4 bg-gray-200 dark:bg-gray-800/10 rounded w-2/3 mb-4" />
          <div class="grid grid-cols-2 gap-2">
            <div class="h-14 bg-gray-100 dark:bg-gray-800/10 rounded-lg" />
            <div class="h-14 bg-gray-100 dark:bg-gray-800/10 rounded-lg" />
          </div>
        </div>
      </div>

      <div
        v-else-if="error"
        class="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm"
      >
        Impossible de charger les départements pour le moment.
      </div>

      <div
        v-else-if="!departements.length"
        class="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-5"
      >
        <div class="font-bold mb-1">Aucune donnée département disponible</div>
        <p class="text-sm">
          Les données LEI n'ont pas encore été publiées. Revenez plus tard.
        </p>
      </div>

      <div v-else>
        <div class="mb-4 text-sm text-gray-600 dark:text-gray-300">
          {{ departements.length }} départements
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          <NuxtLink
            v-for="dept in departements"
            :key="dept.id"
            :to="`${mapBasePath}/departements/${dept.slug}`"
            class="bg-white dark:bg-gray-800/10 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all p-4 group"
          >
            <div class="flex items-center justify-between mb-3">
              <h2 class="font-bold text-gray-900 dark:text-white group-hover:text-green-600 transition-colors">
                {{ dept.nom }}
              </h2>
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
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute();
const { fetchDepartements, formatNumber } = useLeiGeo();

const mapBasePath = computed(() => '/carte-electorale');

const {
  data: departementsData,
  pending,
  error,
} = fetchDepartements();

const departements = computed(() => departementsData.value?.data || []);

useSeoMeta({
  title: "Départements — Carte électorale LEI 2026",
  description: "Consultez les 12 départements du Bénin avec leurs statistiques électorales LEI 2026 : inscrits, communes et arrondissements. Présidentielle 2026.",
  ogType: 'website',
});
</script>
