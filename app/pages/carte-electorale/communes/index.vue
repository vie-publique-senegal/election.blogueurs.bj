<template>
  <div class="min-h-screen bg-gray-50 dark:bg-background">
    <div class="hidden sm:block mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-4">
      <UBreadcrumb
        :links="[
          { label: 'Accueil', to: '/', icon: 'i-heroicons-home' },
          { label: 'Carte LEI', to: mapBasePath },
          { label: 'Communes' },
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
        <p class="text-xs font-bold text-gray-900 dark:text-white truncate">Communes</p>
      </div>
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
      <div class="bg-white dark:bg-gray-800/10 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 p-4 sm:p-5 mb-6">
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
            class="w-full sm:w-96 dark:bg-background"
            variant="none"
            :ui="{ 
              base: 'dark:ring-1 dark:ring-gray-700 focus:ring-2 focus:ring-primary h-12',
              rounded: 'rounded-xl'
            }"
          />
        </div>
      </div>

      <div v-if="pending" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        <div v-for="n in 8" :key="`commune-skeleton-${n}`" class="bg-white dark:bg-gray-800/10 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 p-4 animate-pulse">
          <div class="h-4 bg-gray-200 dark:bg-gray-800/10 rounded w-2/3 mb-4" />
          <div class="h-12 bg-gray-100 dark:bg-gray-800/10 rounded-lg mb-3" />
          <div class="h-8 bg-gray-100 dark:bg-gray-800/10 rounded-lg" />
        </div>
      </div>

      <div v-else-if="error" class="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm">
        Impossible de charger les communes pour le moment.
      </div>

      <div v-else-if="!communes.length" class="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-5">
        <div class="font-bold mb-1">Aucune commune disponible</div>
        <p class="text-sm">
          Les donnees LEI des communes ne sont pas encore publiees.
        </p>
      </div>

      <div v-else>
        <div class="mb-4 text-sm text-gray-600 dark:text-gray-300">
          {{ filteredCommunes.length }} commune<span v-if="filteredCommunes.length !== 1">s</span>
        </div>

        <div v-if="!filteredCommunes.length && searchQuery.trim()" class="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-5 text-center">
          Aucune commune trouvée pour « {{ searchQuery }} »
        </div>

        <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          <NuxtLink
            v-for="commune in filteredCommunes"
            :key="commune.id"
            :to="`${mapBasePath}/communes/${commune.slug}`"
            class="bg-white dark:bg-gray-800/10 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all p-4 group"
          >
            <div class="flex items-center justify-between mb-3">
              <h2 class="font-bold text-gray-900 dark:text-white group-hover:text-green-600 transition-colors">
                {{ commune.nom }}
              </h2>
              <UIcon name="i-heroicons-arrow-right" class="w-4 h-4 text-gray-400 group-hover:text-green-600 transition-colors" />
            </div>

            <div class="grid grid-cols-2 gap-2 text-center mb-3">
              <div class="bg-gray-50 dark:bg-gray-800/10 rounded-lg py-2">
                <div class="text-sm font-bold text-gray-900 dark:text-white">
                  {{ formatNumber((commune?.inscrits ?? 0)) }}
                </div>
                <div class="text-[9px] text-gray-500 uppercase">Inscrits</div>
              </div>
              <div class="bg-gray-50 dark:bg-gray-800/10 rounded-lg py-2">
                <div class="text-sm font-bold text-gray-900 dark:text-white">
                  {{ commune?.nb_arrondissement ?? 0 }}
                </div>
                <div class="text-[9px] text-gray-500 uppercase">Arrondts</div>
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
const { fetchCommunes, formatNumber } = useLeiGeo();

const mapBasePath = computed(() => '/carte-electorale');

const { data: communesData, pending, error } = fetchCommunes();
const communes = computed(() => communesData.value?.data || []);

const searchQuery = ref("");

const filteredCommunes = computed(() => {
  const query = searchQuery.value.trim().toLowerCase();
  if (!query) return communes.value;
  return communes.value.filter((commune) =>
    commune.nom.toLowerCase().includes(query)
  );
});

useSeoMeta({
  title: "Communes — Carte électorale LEI 2026",
  description: "Liste des communes du Bénin avec les inscrits sur les listes électorales LEI 2026 : nombre de votants, arrondissements et bureaux de vote. Présidentielle 2026.",
  ogType: 'website',
});
</script>
