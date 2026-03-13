<script setup lang="ts">
/**
 * Page carte électorale — affiche la carte interactive des départements du Bénin.
 * Deux vues : Carte (ElectionMap) et Liste (tableau des départements).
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

// Toggle Carte / Liste
type ViewMode = 'carte' | 'liste'
const currentView = ref<ViewMode>('carte')

const viewOptions = [
  { key: 'carte' as const, label: 'Carte', icon: 'i-heroicons-map' },
  { key: 'liste' as const, label: 'Liste', icon: 'i-heroicons-list-bullet' },
]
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

          <div class="flex items-center gap-3">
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

            <!-- Toggle Carte / Liste -->
            <div class="flex rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-1 shadow-sm">
              <button
                v-for="option in viewOptions"
                :key="option.key"
                type="button"
                class="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-bold transition-all"
                :class="currentView === option.key
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'"
                @click="currentView = option.key"
              >
                <UIcon :name="option.icon" class="h-4 w-4" />
                <span class="hidden sm:inline">{{ option.label }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Contenu principal -->
    <div class="flex-1 px-4 sm:px-6 lg:px-8 py-4">
      <!-- Vue Carte -->
      <div
        v-if="currentView === 'carte'"
        class="w-full h-[calc(100vh-250px)] min-h-[500px] rounded-2xl overflow-hidden shadow-xl border border-gray-200 dark:border-gray-700"
      >
        <ElectionMap :election-id="selectedElectionId || undefined" />
      </div>

      <!-- Vue Liste (Tableau des départements) -->
      <div v-else class="max-w-7xl mx-auto">
        <ElectionMapDepartmentList :election-id="selectedElectionId || undefined" />
      </div>
    </div>
  </div>
</template>
