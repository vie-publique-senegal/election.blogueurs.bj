<template>
  <div class="min-h-screen bg-gray-50 dark:bg-background">
    <div class="hidden sm:block mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-4">
      <UBreadcrumb
        :links="[
          { label: 'Accueil', to: '/', icon: 'i-heroicons-home' },
          { label: 'Carte LEI', to: mapBasePath },
          { label: 'Circonscriptions' },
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
        <p class="text-xs font-bold text-gray-900 dark:text-white truncate">Circonscriptions</p>
      </div>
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
        <div v-for="n in 6" :key="`circo-skeleton-${n}`" class="bg-white dark:bg-gray-800/10 rounded-xl shadow-md p-4 animate-pulse">
          <div class="h-4 bg-gray-200 dark:bg-gray-800/10 rounded w-2/3 mb-4" />
          <div class="h-12 bg-gray-100 dark:bg-gray-800/10 rounded-lg mb-3" />
          <div class="h-8 bg-gray-100 dark:bg-gray-800/10 rounded-lg" />
        </div>
      </div>

      <div v-else-if="error" class="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm">
        Impossible de charger les circonscriptions pour le moment.
      </div>

      <div v-else-if="!circonscriptions.length" class="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-5">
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
            :to="`${mapBasePath}/circonscriptions/${circo.slug}`"
            class="bg-white dark:bg-gray-800/10 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 p-4 hover:shadow-lg transition-all group"
          >
            <div class="flex items-start justify-between gap-3 mb-3">
              <h2 class="font-bold text-gray-900 dark:text-white group-hover:text-green-600 transition-colors">
                {{ circo.name }}
              </h2>
              <UIcon name="i-heroicons-arrow-right" class="w-4 h-4 text-gray-400 group-hover:text-green-600 transition-colors" />
            </div>

            <div class="grid grid-cols-2 gap-2 text-center">
              <div class="bg-gray-50 dark:bg-gray-800/10 rounded-lg py-2">
                <div class="text-sm font-bold text-gray-900 dark:text-white">
                  {{ circo.seats || 0 }}
                </div>
                <div class="text-[9px] text-gray-500 uppercase">Sièges</div>
              </div>
              <div class="bg-gray-50 dark:bg-gray-800/10 rounded-lg py-2">
                <div class="text-sm font-bold text-gray-900 dark:text-white">
                  {{ circo.region || "-" }}
                </div>
                <div class="text-[9px] text-gray-500 uppercase">Dept</div>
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
const { fetchCirconscriptions } = useLeiGeo();

const mapBasePath = computed(() => '/carte-electorale');

const { data: circonscriptionsData, pending, error } = fetchCirconscriptions();

const circonscriptions = computed(() => {
  const data = (circonscriptionsData.value?.data || []) as any[];
  return data.filter((item) => item.parent === null || item.parent === undefined);
});

useSeoMeta({
  title: "Circonscriptions — Carte électorale LEI 2026",
  description: "Liste des circonscriptions électorales du Bénin (LEI 2026) : communes rattachées et données d'inscription pour l'élection présidentielle.",
  ogType: 'website',
});
</script>
