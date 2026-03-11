<script setup lang="ts">
/**
 * Page carte électorale — affiche la carte interactive des départements du Bénin.
 * URL: /carte-electorale
 */

useSeoMeta({
  title: 'Carte Électorale du Bénin',
  description: 'Visualisez les données électorales par département sur la carte interactive du Bénin.',
})

// Charger les élections pour le sélecteur
const { data: electionsData } = await useFetch<{ data: any[] }>('/api/elections')
const elections = computed(() => electionsData.value?.data ?? [])

const selectedElectionId = ref<string>('')

// Première élection par défaut
watch(elections, (list) => {
  if (list.length && !selectedElectionId.value) {
    selectedElectionId.value = String(list[0].id)
  }
}, { immediate: true })
</script>

<template>
  <div class="min-h-[calc(100vh-80px)] flex flex-col">
    <!-- Header -->
    <div class="bg-gradient-to-b from-gray-50 to-transparent dark:from-gray-900/50 dark:to-transparent border-b border-gray-100 dark:border-gray-800">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 class="text-2xl font-black tracking-tight text-gray-900 dark:text-white">
              🗺️ Carte Électorale
            </h1>
            <p class="text-sm text-gray-500 font-medium mt-1">
              Résultats et données électorales par département
            </p>
          </div>

          <!-- Sélecteur d'élection -->
          <div v-if="elections.length > 1" class="shrink-0">
            <select
              v-model="selectedElectionId"
              class="block w-full sm:w-auto rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-2.5 text-sm font-bold text-gray-900 dark:text-white shadow-sm focus:border-primary focus:ring-primary"
            >
              <option v-for="e in elections" :key="e.id" :value="String(e.id)">
                {{ e.name || `${e.type} ${e.year}` }}
              </option>
            </select>
          </div>
        </div>
      </div>
    </div>

    <!-- Carte -->
    <div class="flex-1 px-4 sm:px-6 lg:px-8 py-4">
      <div class="w-full h-[calc(100vh-250px)] min-h-[500px] rounded-2xl overflow-hidden shadow-xl border border-gray-200 dark:border-gray-700">
        <ElectionMap :election-id="selectedElectionId || undefined" />
      </div>
    </div>
  </div>
</template>
