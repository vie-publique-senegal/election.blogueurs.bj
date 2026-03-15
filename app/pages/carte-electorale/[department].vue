<script setup lang="ts">
/**
 * Page détail département — affiche les communes d'un département.
 * URL: /carte-electorale/:department
 */

const route = useRoute()
const router = useRouter()
const department = decodeURIComponent(route.params.department as string)
const electionId = computed(() => (route.query.electionId as string) || undefined)

useSeoMeta({
  title: `${department} — Carte Électorale du Bénin`,
  description: `Données électorales des communes du département ${department} au Bénin.`,
})

// Charger les données du département
const { data: departmentData, pending, error, refresh } = await useFetch<{ data: { stats: any; communes: any[]; pollingStations: any[] } }>(
  `/api/carte/department/${encodeURIComponent(department)}`,
  {
    query: computed(() => electionId.value ? { electionId: electionId.value } : {}),
    default: () => ({ data: { stats: null, communes: [], pollingStations: [] } }),
  }
)

const stats = computed(() => departmentData.value?.data?.stats)
const communes = computed(() => departmentData.value?.data?.communes ?? [])
const pollingStations = computed(() => departmentData.value?.data?.pollingStations ?? [])

// État local
const search = ref('')
const selectedMunicipality = ref('')
const viewMode = ref<'communes' | 'bureaux'>('bureaux')

// Basculer automatiquement en mode communes si pas de bureaux
watch(pollingStations, (list) => {
  if (list && list.length === 0) {
    viewMode.value = 'communes'
  }
}, { immediate: true })

const municipalities = computed(() => {
  if (pollingStations.value.length > 0) {
    return Array.from(new Set(pollingStations.value.map((ps: any) => ps.municipality))).filter(Boolean).sort()
  }
  return communes.value.map((c: any) => c.municipality).sort()
})

const sortBy = ref('municipality')
const sortDesc = ref(false)

// Filtrage et tri
const filteredItems = computed(() => {
  const isBureaux = viewMode.value === 'bureaux'
  let data = isBureaux ? [...pollingStations.value] : [...communes.value]

  // Filtre par commune
  if (selectedMunicipality.value) {
    data = data.filter((item: any) => item.municipality === selectedMunicipality.value)
  }

  // Recherche
  if (search.value) {
    const q = search.value.toLowerCase().trim()
    data = data.filter((item: any) =>
      item.municipality?.toLowerCase().includes(q) ||
      item.polling_place?.toLowerCase().includes(q) ||
      item.implantation?.toLowerCase().includes(q)
    )
  }

  // Tri
  data.sort((a: any, b: any) => {
    const aVal = a[sortBy.value]
    const bVal = b[sortBy.value]

    if (typeof aVal === 'string' && typeof bVal === 'string') {
      return sortDesc.value
        ? bVal.localeCompare(aVal, 'fr')
        : aVal.localeCompare(bVal, 'fr')
    }

    return sortDesc.value
      ? Number(bVal) - Number(aVal)
      : Number(aVal) - Number(bVal)
  })

  return data
})

const columns = computed(() => {
  if (viewMode.value === 'bureaux') {
    return [
      { key: 'municipality', label: 'Commune' },
      { key: 'polling_place', label: 'Lieu de vote' },
      { key: 'office_number', label: 'N° Bureau' },
      { key: 'voters', label: 'Électeurs' },
      { key: 'implantation', label: 'Implantation' },
    ]
  }
  return [
    { key: 'municipality', label: 'Commune' },
    { key: 'voters', label: 'Électeurs' },
    { key: 'offices', label: 'Bureaux' },
    { key: 'places', label: 'Lieux' },
    { key: 'population', label: 'Population' },
  ]
})

// Gestion du tri
function handleSort(column: string) {
  if (sortBy.value === column) {
    sortDesc.value = !sortDesc.value
  } else {
    sortBy.value = column
    sortDesc.value = false
  }
}

function getSortIcon(column: string) {
  if (sortBy.value !== column) return 'i-heroicons-arrows-up-down'
  return sortDesc.value ? 'i-heroicons-chevron-down' : 'i-heroicons-chevron-up'
}

function formatNumber(n: number | null | undefined): string {
  if (n == null) return '—'
  return n.toLocaleString('fr-FR')
}

function formatPercent(n: any): string {
  if (n == null || n === '') return '—'
  const val = typeof n === 'string' ? parseFloat(n) : n
  if (isNaN(val)) return '—'
  return `${val.toFixed(1)}%`
}

// URL de retour
const backUrl = computed(() => {
  const query: Record<string, string> = {}
  if (electionId.value) query.electionId = electionId.value
  return { path: '/carte-electorale', query }
})

// Stats locales (filtrées)
const localStats = computed(() => {
  if (!filteredItems.value.length) return null
  return {
    totalVoters: filteredItems.value.reduce((s: number, c: any) => s + (c.voters || 0), 0),
    totalOffices: viewMode.value === 'bureaux' ? filteredItems.value.length : filteredItems.value.reduce((s: number, c: any) => s + (c.offices || 0), 0),
    uniqueCommunes: new Set(filteredItems.value.map((c: any) => c.municipality)).size,
  }
})
</script>

<template>
  <div class="min-h-[calc(100vh-80px)] flex flex-col">
    <!-- Header -->
    <div class="bg-gradient-to-b from-gray-50 to-transparent dark:from-gray-900/50 dark:to-transparent border-b border-gray-100 dark:border-gray-800">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            <NuxtLink
              :to="backUrl"
              class="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              <UIcon name="i-heroicons-arrow-left" class="h-4 w-4 text-gray-600 dark:text-gray-300" />
            </NuxtLink>
            <div>
              <h1 class="text-2xl font-black tracking-tight text-gray-900 dark:text-white">
                📍 {{ department }}
              </h1>
              <p class="text-sm text-gray-500 font-medium mt-0.5">
                Données électorales détaillées
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Contenu -->
    <div class="flex-1 px-4 sm:px-6 lg:px-8 py-6">
      <div class="max-w-7xl mx-auto space-y-6">
        <!-- Loading -->
        <div v-if="pending" class="flex justify-center py-16">
          <div class="text-center space-y-3">
            <div class="h-10 w-10 mx-auto border-4 border-primary border-t-transparent rounded-full animate-spin" />
            <p class="text-sm font-bold text-gray-500 uppercase tracking-widest">Chargement…</p>
          </div>
        </div>

        <!-- Erreur -->
        <UAlert v-else-if="error" color="red" variant="subtle" title="Erreur de chargement">
          <template #description>
            Impossible de charger les données du département.
            <UButton variant="link" color="red" size="xs" @click="refresh()">Réessayer</UButton>
          </template>
        </UAlert>

        <template v-else>
          <!-- Statistiques du département -->
          <div v-if="stats" class="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
            <div class="relative overflow-hidden rounded-2xl bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 p-5 shadow-sm ring-1 ring-gray-200 dark:ring-gray-700/50 group hover:shadow-md transition-all">
              <div class="absolute -right-4 -top-4 h-16 w-16 rounded-full bg-primary/10 dark:bg-primary/20 transition-transform group-hover:scale-150" />
              <div class="relative flex flex-col">
                <div class="flex items-center gap-2 mb-2">
                  <div class="flex h-6 w-6 items-center justify-center rounded-md bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                    <UIcon name="i-heroicons-building-office-2" class="h-3.5 w-3.5" />
                  </div>
                  <p class="text-[10px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-400">Communes</p>
                </div>
                <p class="text-3xl font-black tracking-tight text-gray-900 dark:text-white drop-shadow-sm">{{ stats.communesCount }}</p>
              </div>
            </div>

            <div class="relative overflow-hidden rounded-2xl bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 p-5 shadow-sm ring-1 ring-gray-200 dark:ring-gray-700/50 group hover:shadow-md transition-all">
              <div class="absolute -right-4 -top-4 h-16 w-16 rounded-full bg-red-500/10 dark:bg-red-500/20 transition-transform group-hover:scale-150" />
              <div class="relative flex flex-col">
                <div class="flex items-center gap-2 mb-2">
                  <div class="flex h-6 w-6 items-center justify-center rounded-md bg-red-50 dark:bg-red-900/30 text-red-500 dark:text-red-400">
                    <UIcon name="i-heroicons-users" class="h-3.5 w-3.5" />
                  </div>
                  <p class="text-[10px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-400">Électeurs</p>
                </div>
                <p class="text-3xl font-black tracking-tight text-red-600 dark:text-red-500 drop-shadow-sm">{{ formatNumber(stats.totalVoters) }}</p>
              </div>
            </div>

            <div class="relative overflow-hidden rounded-2xl bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 p-5 shadow-sm ring-1 ring-gray-200 dark:ring-gray-700/50 group hover:shadow-md transition-all">
              <div class="absolute -right-4 -top-4 h-16 w-16 rounded-full bg-blue-500/10 dark:bg-blue-500/20 transition-transform group-hover:scale-150" />
              <div class="relative flex flex-col">
                <div class="flex items-center gap-2 mb-2">
                  <div class="flex h-6 w-6 items-center justify-center rounded-md bg-blue-50 dark:bg-blue-900/30 text-blue-500 dark:text-blue-400">
                    <UIcon name="i-heroicons-inbox-arrow-down" class="h-3.5 w-3.5" />
                  </div>
                  <p class="text-[10px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-400">Bureaux</p>
                </div>
                <p class="text-3xl font-black tracking-tight text-gray-900 dark:text-white drop-shadow-sm">{{ formatNumber(stats.totalOffices) }}</p>
              </div>
            </div>

            <div class="relative overflow-hidden rounded-2xl bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 p-5 shadow-sm ring-1 ring-gray-200 dark:ring-gray-700/50 group hover:shadow-md transition-all">
              <div class="absolute -right-4 -top-4 h-16 w-16 rounded-full bg-amber-500/10 dark:bg-amber-500/20 transition-transform group-hover:scale-150" />
              <div class="relative flex flex-col">
                <div class="flex items-center gap-2 mb-2">
                  <div class="flex h-6 w-6 items-center justify-center rounded-md bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-500">
                    <UIcon name="i-heroicons-map-pin" class="h-3.5 w-3.5" />
                  </div>
                  <p class="text-[10px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-400">Lieux</p>
                </div>
                <p class="text-3xl font-black tracking-tight text-gray-900 dark:text-white drop-shadow-sm">{{ formatNumber(stats.totalPlaces) }}</p>
              </div>
            </div>

            <div class="relative overflow-hidden rounded-2xl bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 p-5 shadow-sm ring-1 ring-gray-200 dark:ring-gray-700/50 group hover:shadow-md transition-all hidden lg:block">
              <div class="absolute -right-4 -top-4 h-16 w-16 rounded-full bg-emerald-500/10 dark:bg-emerald-500/20 transition-transform group-hover:scale-150" />
              <div class="relative flex flex-col">
                <div class="flex items-center gap-2 mb-2">
                  <div class="flex h-6 w-6 items-center justify-center rounded-md bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-500">
                    <UIcon name="i-heroicons-user-group" class="h-3.5 w-3.5" />
                  </div>
                  <p class="text-[10px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-400">Population</p>
                </div>
                <p class="text-3xl font-black tracking-tight text-gray-900 dark:text-white drop-shadow-sm">{{ formatNumber(stats.totalPopulation) }}</p>
              </div>
            </div>
          </div>

          <!-- Filtres style vpsn -->
          <div class="flex flex-col sm:flex-row gap-3">
            <UInput
              v-model="search"
              icon="i-heroicons-magnifying-glass"
              placeholder="Rechercher..."
              class="w-full sm:max-w-sm"
            />
            <USelect
              v-model="selectedMunicipality"
              :options="municipalities"
              placeholder="Filtrer par commune"
              class="w-full sm:max-w-xs"
            >
              <template #leading>
                <UIcon name="i-heroicons-building-office-2" class="h-4 w-4 text-gray-400" />
              </template>
            </USelect>
            <UButton
              v-if="search || selectedMunicipality"
              variant="ghost"
              color="gray"
              icon="i-heroicons-x-mark"
              @click="search = ''; selectedMunicipality = ''"
            />
          </div>

          <!-- Tableau -->
          <div class="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
            <table class="w-full text-sm">
              <thead class="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                <tr>
                  <th
                    v-for="col in columns"
                    :key="col.key"
                    class="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 cursor-pointer select-none hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
                    @click="handleSort(col.key)"
                  >
                    <div class="flex items-center gap-1.5">
                      {{ col.label }}
                      <UIcon :name="getSortIcon(col.key)" class="h-3.5 w-3.5" />
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100 dark:divide-gray-800">
                <tr
                  v-for="item in filteredItems"
                  :key="item.id"
                  class="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                >
                  <template v-if="viewMode === 'bureaux'">
                    <td class="px-4 py-3 font-bold text-gray-900 dark:text-white">{{ item.municipality }}</td>
                    <td class="px-4 py-3 text-gray-700 dark:text-gray-300">{{ item.polling_place }}</td>
                    <td class="px-4 py-3 tabular-nums text-gray-700 dark:text-gray-300">{{ item.office_number }}</td>
                    <td class="px-4 py-3 tabular-nums font-bold text-red-600 dark:text-red-500">{{ formatNumber(item.voters) }}</td>
                    <td class="px-4 py-3 text-xs text-gray-500">{{ item.implantation || '—' }}</td>
                  </template>
                  <template v-else>
                    <td class="px-4 py-3">
                      <div class="flex items-center gap-2">
                        <div
                          v-if="item.coalitionGagnante?.color"
                          class="h-2.5 w-2.5 rounded-full shrink-0"
                          :style="{ backgroundColor: item.coalitionGagnante.color }"
                        />
                        <div>
                          <p class="font-bold text-gray-900 dark:text-white">{{ item.municipality }}</p>
                          <p v-if="item.coalitionGagnante?.name" class="text-[10px] text-gray-500">
                            {{ item.coalitionGagnante.acronym || item.coalitionGagnante.name }}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td class="px-4 py-3 tabular-nums font-bold text-red-600 dark:text-red-500">{{ formatNumber(item.voters) }}</td>
                    <td class="px-4 py-3 tabular-nums text-gray-700 dark:text-gray-300">{{ formatNumber(item.offices) }}</td>
                    <td class="px-4 py-3 tabular-nums text-gray-700 dark:text-gray-300">{{ formatNumber(item.places) }}</td>
                    <td class="px-4 py-3 tabular-nums text-gray-700 dark:text-gray-300">{{ formatNumber(item.population) }}</td>
                  </template>
                </tr>
              </tbody>
            </table>

            <!-- Aucun résultat -->
            <div v-if="filteredItems.length === 0" class="py-12 text-center">
              <UIcon name="i-heroicons-magnifying-glass" class="h-8 w-8 mx-auto text-gray-300 mb-2" />
              <p class="text-gray-500 font-medium">Aucun résultat trouvé.</p>
            </div>
          </div>

          <!-- Stats filtrées -->
          <div v-if="localStats" class="rounded-xl bg-gray-50 dark:bg-gray-800 p-4 text-xs font-bold text-gray-500 uppercase tracking-widest">
            Affichage :
            <span class="text-gray-900 dark:text-white">{{ filteredItems.length }} {{ viewMode === 'bureaux' ? 'bureaux' : 'communes' }}</span> |
            <span class="text-gray-900 dark:text-white">{{ formatNumber(localStats.totalVoters) }}</span> électeurs
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

