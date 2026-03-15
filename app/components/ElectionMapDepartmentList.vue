<script setup lang="ts">
/**
 * ElectionMapDepartmentList — Tableau des départements avec navigation vers les communes.
 */
interface Props {
  electionId?: string | number
}

const props = defineProps<Props>()
const router = useRouter()

// Charger les départements agrégés
const { data: departmentsData, pending, error, refresh } = await useFetch<{ data: any[] }>('/api/carte/departments', {
  query: computed(() => props.electionId ? { electionId: props.electionId } : {}),
  default: () => ({ data: [] }),
})

const departments = computed(() => departmentsData.value?.data ?? [])

// État local
const search = ref('')
const sortBy = ref('department')
const sortDesc = ref(false)

// Filtrage et tri
const filteredDepartments = computed(() => {
  let filtered = [...departments.value]

  if (search.value) {
    const q = search.value.toLowerCase().trim()
    filtered = filtered.filter((dept: any) =>
      dept.department.toLowerCase().includes(q) ||
      dept.region?.toLowerCase().includes(q)
    )
  }

  filtered.sort((a: any, b: any) => {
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

  return filtered
})

// Navigation vers le détail d'un département
function navigateToDepartment(dept: any) {
  const query: Record<string, string> = {}
  if (props.electionId) {
    query.electionId = String(props.electionId)
  }
  router.push({
    path: `/carte-electorale/${encodeURIComponent(dept.department)}`,
    query,
  })
}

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

// Stats globales
const totalStats = computed(() => ({
  departments: departments.value.length,
  voters: departments.value.reduce((sum: number, d: any) => sum + (d.totalVoters ?? 0), 0),
  offices: departments.value.reduce((sum: number, d: any) => sum + (d.totalOffices ?? 0), 0),
  communes: departments.value.reduce((sum: number, d: any) => sum + (d.communesCount ?? 0), 0),
}))
</script>

<template>
  <div class="space-y-4">
    <!-- Statistiques résumées -->
    <div class="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-4">
      <div class="relative overflow-hidden rounded-2xl bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 p-5 shadow-sm ring-1 ring-gray-200 dark:ring-gray-700/50 group hover:shadow-md transition-all">
        <div class="absolute -right-4 -top-4 h-16 w-16 rounded-full bg-primary/10 dark:bg-primary/20 transition-transform group-hover:scale-150" />
        <div class="relative flex flex-col">
          <div class="flex items-center gap-2 mb-2">
            <div class="flex h-6 w-6 items-center justify-center rounded-md bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
              <UIcon name="i-heroicons-map" class="h-3.5 w-3.5" />
            </div>
            <p class="text-[10px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-400">Départements</p>
          </div>
          <p class="text-3xl font-black tracking-tight text-gray-900 dark:text-white drop-shadow-sm">{{ totalStats.departments }}</p>
        </div>
      </div>

      <div class="relative overflow-hidden rounded-2xl bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 p-5 shadow-sm ring-1 ring-gray-200 dark:ring-gray-700/50 group hover:shadow-md transition-all">
        <div class="absolute -right-4 -top-4 h-16 w-16 rounded-full bg-blue-500/10 dark:bg-blue-500/20 transition-transform group-hover:scale-150" />
        <div class="relative flex flex-col">
          <div class="flex items-center gap-2 mb-2">
            <div class="flex h-6 w-6 items-center justify-center rounded-md bg-blue-50 dark:bg-blue-900/30 text-blue-500 dark:text-blue-400">
              <UIcon name="i-heroicons-building-office-2" class="h-3.5 w-3.5" />
            </div>
            <p class="text-[10px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-400">Communes</p>
          </div>
          <p class="text-3xl font-black tracking-tight text-gray-900 dark:text-white drop-shadow-sm">{{ formatNumber(totalStats.communes) }}</p>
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
          <p class="text-3xl font-black tracking-tight text-red-600 dark:text-red-500 drop-shadow-sm">{{ formatNumber(totalStats.voters) }}</p>
        </div>
      </div>

      <div class="relative overflow-hidden rounded-2xl bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 p-5 shadow-sm ring-1 ring-gray-200 dark:ring-gray-700/50 group hover:shadow-md transition-all">
        <div class="absolute -right-4 -top-4 h-16 w-16 rounded-full bg-amber-500/10 dark:bg-amber-500/20 transition-transform group-hover:scale-150" />
        <div class="relative flex flex-col">
          <div class="flex items-center gap-2 mb-2">
            <div class="flex h-6 w-6 items-center justify-center rounded-md bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-500">
              <UIcon name="i-heroicons-inbox-arrow-down" class="h-3.5 w-3.5" />
            </div>
            <p class="text-[10px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-400">Bureaux</p>
          </div>
          <p class="text-3xl font-black tracking-tight text-gray-900 dark:text-white drop-shadow-sm">{{ formatNumber(totalStats.offices) }}</p>
        </div>
      </div>
    </div>

    <!-- Barre de recherche -->
    <div class="flex items-center gap-3">
      <UInput
        v-model="search"
        icon="i-heroicons-magnifying-glass"
        placeholder="Rechercher un département..."
        class="flex-1 max-w-sm"
      />
      <UButton
        v-if="error"
        icon="i-heroicons-arrow-path"
        variant="ghost"
        @click="refresh()"
      >
        Réessayer
      </UButton>
    </div>

    <!-- Loading -->
    <div v-if="pending" class="flex justify-center py-12">
      <div class="text-center space-y-3">
        <div class="h-8 w-8 mx-auto border-4 border-primary border-t-transparent rounded-full animate-spin" />
        <p class="text-sm font-medium text-gray-500">Chargement des départements…</p>
      </div>
    </div>

    <!-- Erreur -->
    <UAlert v-else-if="error" color="red" variant="subtle" title="Erreur de chargement">
      <template #description>
        Impossible de charger les données départementales.
      </template>
    </UAlert>

    <!-- Tableau des départements -->
    <div v-else class="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
      <table class="w-full text-sm">
        <thead class="bg-gray-50 dark:bg-gray-800">
          <tr>
            <th
              v-for="col in [
                { key: 'department', label: 'Département' },
                { key: 'communesCount', label: 'Communes' },
                { key: 'totalVoters', label: 'Électeurs' },
                { key: 'totalOffices', label: 'Bureaux' },
                { key: 'totalPopulation', label: 'Population' },
              ]"
              :key="col.key"
              class="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 cursor-pointer select-none hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
              @click="handleSort(col.key)"
            >
              <div class="flex items-center gap-1.5">
                {{ col.label }}
                <UIcon :name="getSortIcon(col.key)" class="h-3.5 w-3.5" />
              </div>
            </th>
            <th class="px-4 py-3 w-10" />
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100 dark:divide-gray-800">
          <tr
            v-for="dept in filteredDepartments"
            :key="dept.department"
            class="hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer transition-colors"
            @click="navigateToDepartment(dept)"
          >
            <td class="px-4 py-3">
              <div class="flex items-center gap-2">
                <div
                  v-if="dept.coalitionGagnante?.color"
                  class="h-3 w-3 rounded-full shrink-0"
                  :style="{ backgroundColor: dept.coalitionGagnante.color }"
                />
                <div>
                  <p class="font-bold text-gray-900 dark:text-white">{{ dept.department }}</p>
                  <p v-if="dept.region && dept.region !== dept.department" class="text-xs text-gray-500">{{ dept.region }}</p>
                </div>
              </div>
            </td>
            <td class="px-4 py-3 tabular-nums text-gray-700 dark:text-gray-300">{{ dept.communesCount }}</td>
            <td class="px-4 py-3 tabular-nums font-medium text-gray-700 dark:text-gray-300">{{ formatNumber(dept.totalVoters) }}</td>
            <td class="px-4 py-3 tabular-nums text-gray-700 dark:text-gray-300">{{ formatNumber(dept.totalOffices) }}</td>
            <td class="px-4 py-3 tabular-nums text-gray-700 dark:text-gray-300">{{ formatNumber(dept.totalPopulation) }}</td>
            <td class="px-4 py-3">
              <UIcon name="i-heroicons-chevron-right" class="h-4 w-4 text-gray-400" />
            </td>
          </tr>
        </tbody>
      </table>

      <!-- Aucun résultat -->
      <div v-if="filteredDepartments.length === 0 && !pending" class="py-8 text-center text-gray-500">
        Aucun département ne correspond à votre recherche.
      </div>
    </div>

    <!-- Total -->
    <div v-if="filteredDepartments.length > 0" class="text-right text-sm text-gray-500">
      {{ filteredDepartments.length }} département(s)
    </div>
  </div>
</template>
