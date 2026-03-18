<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900">
    <!-- Header -->
    <div class="bg-gradient-to-r from-green-600 to-green-800 text-white py-8 px-4">
      <div class="max-w-7xl mx-auto">
        <div class="flex items-center gap-2 text-green-200 text-xs font-bold uppercase tracking-wider mb-2">
          <NuxtLink to="/" class="hover:text-white transition-colors">Accueil</NuxtLink>
          <UIcon name="i-heroicons-chevron-right" class="w-3 h-3" />
          <span>Carte Électorale</span>
        </div>
        <h1 class="text-2xl sm:text-3xl font-black tracking-tight mb-2">
          Carte Électorale du Bénin
        </h1>
        <p class="text-green-100 text-sm max-w-2xl">
          Liste Électorale Informatisée (LEI) 2026 —
          <span class="font-bold">{{ formatNumber(totalInscrits) }} électeurs</span>
          répartis sur {{ departements.length }} départements et {{ communes.length }} communes.
        </p>
      </div>
    </div>

    <!-- Stats Cards -->
    <div class="max-w-7xl mx-auto px-4 -mt-4">
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div class="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 text-center">
          <div class="text-2xl font-black text-gray-900 dark:text-white">{{ departements.length }}</div>
          <div class="text-[10px] text-gray-500 uppercase tracking-wider font-bold">Départements</div>
        </div>
        <div class="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 text-center">
          <div class="text-2xl font-black text-gray-900 dark:text-white">{{ communes.length }}</div>
          <div class="text-[10px] text-gray-500 uppercase tracking-wider font-bold">Communes</div>
        </div>
        <div class="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 text-center">
          <div class="text-2xl font-black text-gray-900 dark:text-white">{{ formatNumber(totalBureaux) }}</div>
          <div class="text-[10px] text-gray-500 uppercase tracking-wider font-bold">Bureaux de vote</div>
        </div>
        <div class="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 text-center">
          <div class="text-2xl font-black text-gray-900 dark:text-white">{{ percentFemmesTotal.toFixed(1) }}%</div>
          <div class="text-[10px] text-gray-500 uppercase tracking-wider font-bold">Femmes</div>
        </div>
      </div>
    </div>

    <!-- Map Section -->
    <div class="max-w-7xl mx-auto px-4 py-8">
      <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden">
        <div class="p-4 border-b border-gray-100 dark:border-gray-700">
          <h2 class="text-sm font-black text-gray-900 dark:text-white uppercase tracking-wider">
            Carte interactive
          </h2>
          <p class="text-xs text-gray-500 mt-1">
            Cliquez sur un département pour voir ses communes, puis sur une commune pour afficher les détails.
          </p>
        </div>
        <div class="h-[600px]">
          <ClientOnly>
            <LeiCarteBeninInteractive
              v-if="departements.length && communes.length"
              :departements="departements"
              :communes="communes"
            />
            <template #fallback>
              <div class="h-full flex items-center justify-center bg-gray-100 dark:bg-gray-700">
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
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        <NuxtLink
          v-for="dept in departements"
          :key="dept.id"
          :to="`/carte-electorale/departement/${dept.slug}`"
          class="bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-lg transition-all p-4 group"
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
            <div class="bg-gray-50 dark:bg-gray-700 rounded-lg py-2">
              <div class="text-sm font-bold text-gray-900 dark:text-white">
                {{ formatNumber(dept.inscrits) }}
              </div>
              <div class="text-[9px] text-gray-500 uppercase">Inscrits</div>
            </div>
            <div class="bg-gray-50 dark:bg-gray-700 rounded-lg py-2">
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
const { fetchDepartements, fetchCommunes, formatNumber } = useLeiGeo();

useSeoMeta({
  title: "Carte Électorale du Bénin — LEI 2026",
  description:
    "Explorez la carte interactive des électeurs inscrits au Bénin. 7 834 608 électeurs répartis sur 12 départements et 77 communes. Données LEI 2026.",
});

const { data: departementsData } = await fetchDepartements();
const { data: communesData } = await fetchCommunes();

const departements = computed(() => departementsData.value?.data || []);
const communes = computed(() => communesData.value?.data || []);

const totalInscrits = computed(() =>
  departements.value.reduce((sum, d) => sum + d.inscrits, 0)
);

const totalBureaux = computed(() =>
  departements.value.reduce((sum, d) => sum + d.nb_pv, 0)
);

const percentFemmesTotal = computed(() => {
  const totalHommes = departements.value.reduce((sum, d) => sum + d.hommes, 0);
  const totalFemmes = departements.value.reduce((sum, d) => sum + d.femmes, 0);
  const total = totalHommes + totalFemmes;
  return total > 0 ? (totalFemmes / total) * 100 : 0;
});
</script>
