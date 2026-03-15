<script setup lang="ts">
/**
 * ElectionMap — Carte choroplèthe Leaflet affichant les départements du Bénin.
 * Consomme un GeoJSON FeatureCollection depuis /api/carte.
 */

interface Props {
  electionId?: string | number
}

const props = defineProps<Props>()

const selectedDepartement = ref<any>(null)
const isMobile = ref(false)
const geojsonLayerRef = ref<any>(null)
const darkTiles = ref(true)

const tileUrl = computed(() =>
  darkTiles.value
    ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
    : 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png'
)

onMounted(() => {
  isMobile.value = window.innerWidth < 768
  window.addEventListener('resize', () => { isMobile.value = window.innerWidth < 768 })
})

// Charger les élections pour auto-sélection quand aucun electionId n'est passé
const { data: electionsData } = await useFetch<{ data: any[] }>('/api/elections')
const resolvedElectionId = computed(() => {
  if (props.electionId) return props.electionId
  const list = electionsData.value?.data ?? []
  return list.length ? list[0].id : undefined
})

// Charger les données GeoJSON
const { data: geojson, pending } = await useFetch<any>('/api/carte', {
  query: computed(() => resolvedElectionId.value ? { electionId: resolvedElectionId.value } : {}),
  default: () => ({ type: 'FeatureCollection', features: [] }),
})

// Centre du Bénin
const center = ref<[number, number]>([9.3, 2.3])
const zoom = ref(7)

// Couleurs par défaut pour départements
const DEPT_COLORS: Record<string, string> = {
  Alibori: '#2563eb',
  Atakora: '#059669',
  Atlantique: '#d97706',
  Borgou: '#dc2626',
  Collines: '#7c3aed',
  Donga: '#0891b2',
  Kouffo: '#be185d',
  Littoral: '#ea580c',
  Mono: '#4f46e5',
  Oueme: '#16a34a',
  'Ouémé': '#16a34a',
  Plateau: '#ca8a04',
  Zou: '#9333ea',
}

function getFeatureColor(feature: any): string {
  const dept = String(feature.properties?.departement || '').trim()
  if (!dept) return '#6b7280'
  const normalizedDept = dept.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  return DEPT_COLORS[dept] || DEPT_COLORS[normalizedDept] || '#6b7280'
}

function style(feature: any) {
  const isSelected = selectedDepartement.value?.properties?.id === feature.properties?.id
  return {
    fillColor: getFeatureColor(feature),
    weight: isSelected ? 3 : 1.5,
    opacity: 1,
    color: isSelected ? '#ffffff' : 'rgba(0,0,0,0.25)',
    fillOpacity: isSelected ? 0.95 : 0.85,
  }
}

// Interactivité GeoJSON
function onEachFeature(feature: any, layer: any) {
  // Appliquer la couleur directement sur le layer (plus fiable que l'option style du GeoJSON)
  layer.setStyle({
    fillColor: getFeatureColor(feature),
    weight: 1.5,
    opacity: 1,
    color: 'rgba(0,0,0,0.3)',
    fillOpacity: 0.85,
  })

  // Tooltip permanent avec le nom du département
  layer.bindTooltip(feature.properties?.departement || '', {
    permanent: true,
    direction: 'center',
    className: 'dept-label',
  })

  layer.on({
    mouseover: (e: any) => {
      const l = e.target
      l.setStyle({
        weight: 3,
        color: '#ffffff',
        fillOpacity: 1,
        fillColor: getFeatureColor(feature),
      })
      l.bringToFront()
    },
    mouseout: (e: any) => {
      if (selectedDepartement.value?.properties?.id !== feature.properties?.id) {
        e.target.setStyle(style(feature))
      }
    },
    click: () => {
      selectedDepartement.value = feature
    },
  })
}

// Options GeoJSON pour Leaflet
const geojsonOptions = computed(() => ({
  style,
  onEachFeature,
}))

// Formater les nombres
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

// Fermer le panneau
function closePanel() {
  selectedDepartement.value = null
}

// Navigation vers les communes du département
const router = useRouter()
function navigateToDepartment() {
  if (!selectedDepartement.value) return
  const dept = selectedDepartement.value.properties.departement
  const query: Record<string, string> = {}
  if (props.electionId) {
    query.electionId = String(props.electionId)
  }
  router.push({
    path: `/carte-electorale/${encodeURIComponent(dept)}`,
    query,
  })
}

// Stats agrégées — nombre de départements uniques
const stats = computed(() => {
  const features = geojson.value?.features ?? []
  const uniqueDepts = new Set(features.map((f: any) => f.properties.departement))
  const totalVoters = features.reduce((sum: number, f: any) => sum + (f.properties.voters ?? 0), 0)
  const totalOffices = features.reduce((sum: number, f: any) => sum + (f.properties.offices ?? 0), 0)
  const totalSeats = features.reduce((sum: number, f: any) => sum + (f.properties.seat ?? 0), 0)
  return { totalVoters, totalOffices, totalSeats, departments: uniqueDepts.size }
})
</script>

<template>
  <div class="relative w-full h-full min-h-[500px]">
    <!-- Loading -->
    <div v-if="pending" class="absolute inset-0 z-20 flex items-center justify-center bg-gray-100/80 dark:bg-gray-900/80">
      <div class="text-center space-y-3">
        <div class="h-10 w-10 mx-auto border-4 border-primary border-t-transparent rounded-full animate-spin" />
        <p class="text-sm font-bold text-gray-500 uppercase tracking-widest">Chargement de la carte…</p>
      </div>
    </div>

    <!-- Map -->
    <LMap
      ref="map"
      :zoom="zoom"
      :center="center"
      :use-global-leaflet="false"
      :options="{ zoomControl: false, attributionControl: false }"
      class="w-full h-full z-10 rounded-2xl"
    >
      <LTileLayer
        :url="tileUrl"
        attribution="&copy; OpenStreetMap &copy; CARTO"
        :options="{ maxZoom: 18 }"
      />
      <LControlZoom position="topright" />
      <LGeoJson
        v-if="geojson?.features?.length"
        ref="geojsonLayerRef"
        :geojson="geojson"
        :options="geojsonOptions"
      />
    </LMap>

    <!-- Barre stats en haut -->
    <div class="absolute top-4 left-4 right-4 z-20 pointer-events-none">
      <div class="inline-flex items-center gap-4 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl px-4 py-2.5 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 pointer-events-auto">
        <!-- Theme toggle -->
        <button
          type="button"
          class="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          title="Changer le thème de la carte"
          @click="darkTiles = !darkTiles"
        >
          <UIcon :name="darkTiles ? 'i-heroicons-sun' : 'i-heroicons-moon'" class="h-4 w-4 text-gray-700 dark:text-gray-300" />
        </button>
        <div class="h-6 w-px bg-gray-200 dark:bg-gray-700" />
        <div class="flex items-center gap-2">
          <span class="text-lg">🗳️</span>
          <div>
            <p class="text-[10px] font-bold uppercase tracking-widest text-gray-400">Départements</p>
            <p class="text-sm font-black text-gray-900 dark:text-white">{{ stats.departments }}</p>
          </div>
        </div>
        <div v-if="stats.totalVoters" class="flex items-center gap-2 border-l pl-4 border-gray-200 dark:border-gray-700">
          <span class="text-lg">👥</span>
          <div>
            <p class="text-[10px] font-bold uppercase tracking-widest text-gray-400">Électeurs</p>
            <p class="text-sm font-black text-gray-900 dark:text-white">{{ formatNumber(stats.totalVoters) }}</p>
          </div>
        </div>
        <div v-if="stats.totalOffices" class="flex items-center gap-2 border-l pl-4 border-gray-200 dark:border-gray-700">
          <span class="text-lg">🏛️</span>
          <div>
            <p class="text-[10px] font-bold uppercase tracking-widest text-gray-400">Bureaux</p>
            <p class="text-sm font-black text-gray-900 dark:text-white">{{ formatNumber(stats.totalOffices) }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Desktop: Panneau département sélectionné (slide from right) -->
    <Transition
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="translate-x-full opacity-0"
      enter-to-class="translate-x-0 opacity-100"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="translate-x-0 opacity-100"
      leave-to-class="translate-x-full opacity-0"
    >
      <div
        v-if="selectedDepartement && !isMobile"
        class="absolute top-4 right-16 z-20 w-72 max-h-[calc(100%-2rem)] overflow-y-auto bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700"
      >
        <!-- Shared panel content -->
        <div class="p-5 space-y-4">
          <div class="flex items-start justify-between">
            <div>
              <h3 class="text-lg font-black text-gray-900 dark:text-white tracking-tight">
                {{ selectedDepartement.properties.departement }}
              </h3>
              <p v-if="selectedDepartement.properties.region && selectedDepartement.properties.region !== selectedDepartement.properties.departement" class="text-xs text-gray-500 font-medium">
                {{ selectedDepartement.properties.region }}
              </p>
            </div>
            <button class="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors" @click="closePanel">
              <UIcon name="i-heroicons-x-mark" class="h-4 w-4 text-gray-400" />
            </button>
          </div>

          <!-- Coalition gagnante avec % et voix -->
          <div
            v-if="selectedDepartement.properties.coalition_gagnante?.name"
            class="rounded-xl px-3 py-2.5"
            :style="{ backgroundColor: (selectedDepartement.properties.coalition_gagnante.color || '#6b7280') + '15' }"
          >
            <div class="flex items-center gap-2">
              <div class="h-3 w-3 rounded-full shrink-0" :style="{ backgroundColor: selectedDepartement.properties.coalition_gagnante.color || '#6b7280' }" />
              <p class="text-xs font-black text-gray-900 dark:text-white">{{ selectedDepartement.properties.coalition_gagnante.name }}</p>
            </div>
            <div v-if="selectedDepartement.properties.coalition_gagnante.acronym" class="mt-1 ml-5 text-[10px] text-gray-500">
              {{ selectedDepartement.properties.coalition_gagnante.acronym }}
            </div>
            <div v-if="selectedDepartement.properties.coalition_gagnante.voix || selectedDepartement.properties.coalition_gagnante.pourcentage" class="mt-2 ml-5 flex items-center gap-3">
              <span v-if="selectedDepartement.properties.coalition_gagnante.pourcentage" class="text-sm font-black" :style="{ color: selectedDepartement.properties.coalition_gagnante.color || '#6b7280' }">
                {{ formatPercent(selectedDepartement.properties.coalition_gagnante.pourcentage) }}
              </span>
              <span v-if="selectedDepartement.properties.coalition_gagnante.voix" class="text-[10px] text-gray-500">
                {{ formatNumber(selectedDepartement.properties.coalition_gagnante.voix) }} voix
              </span>
            </div>
          </div>

          <!-- Données -->
          <div class="space-y-2">
            <div v-if="selectedDepartement.properties.voters" class="flex items-center justify-between py-1.5 border-b border-gray-100 dark:border-gray-800">
              <span class="text-xs font-medium text-gray-500">Électeurs inscrits</span>
              <span class="text-xs font-black text-gray-900 dark:text-white">{{ formatNumber(selectedDepartement.properties.voters) }}</span>
            </div>
            <div v-if="selectedDepartement.properties.offices" class="flex items-center justify-between py-1.5 border-b border-gray-100 dark:border-gray-800">
              <span class="text-xs font-medium text-gray-500">Bureaux de vote</span>
              <span class="text-xs font-black text-gray-900 dark:text-white">{{ formatNumber(selectedDepartement.properties.offices) }}</span>
            </div>
            <div v-if="selectedDepartement.properties.seat" class="flex items-center justify-between py-1.5 border-b border-gray-100 dark:border-gray-800">
              <span class="text-xs font-medium text-gray-500">Sièges</span>
              <span class="text-xs font-black text-gray-900 dark:text-white">{{ selectedDepartement.properties.seat }}</span>
            </div>
            <div v-if="selectedDepartement.properties.population" class="flex items-center justify-between py-1.5 border-b border-gray-100 dark:border-gray-800">
              <span class="text-xs font-medium text-gray-500">Population</span>
              <span class="text-xs font-black text-gray-900 dark:text-white">{{ formatNumber(selectedDepartement.properties.population) }}</span>
            </div>
          </div>

          <!-- Participation horaire -->
          <div v-if="selectedDepartement.properties.participation_10h != null || selectedDepartement.properties.participation_12h != null || selectedDepartement.properties.participation_14h != null || selectedDepartement.properties.participation_17h != null">
            <p class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Participation</p>
            <div class="grid grid-cols-4 gap-1.5">
              <div v-for="h in ['10h', '12h', '14h', '17h']" :key="h" class="text-center rounded-lg bg-gray-50 dark:bg-gray-800 py-2 px-1">
                <p class="text-[9px] font-bold text-gray-400 uppercase">{{ h }}</p>
                <p class="text-xs font-black text-gray-900 dark:text-white mt-0.5">
                  {{ formatPercent(selectedDepartement.properties[`participation_${h}`]) }}
                </p>
              </div>
            </div>
          </div>

          <!-- Bouton communes (desktop) -->
          <button
            type="button"
            class="w-full mt-2 flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:opacity-90 transition-opacity"
            @click="navigateToDepartment"
          >
            <UIcon name="i-heroicons-building-office-2" class="h-4 w-4" />
            Voir les communes
          </button>
        </div>
      </div>
    </Transition>

    <!-- Mobile: Backdrop -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="selectedDepartement && isMobile"
        class="fixed inset-0 z-[55] bg-black/40 backdrop-blur-sm"
        @click="closePanel"
      />
    </Transition>

    <!-- Mobile: Bottom sheet -->
    <Transition
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="translate-y-full"
      enter-to-class="translate-y-0"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="translate-y-0"
      leave-to-class="translate-y-full"
    >
      <div
        v-if="selectedDepartement && isMobile"
        class="fixed bottom-0 left-0 right-0 z-[60] bg-white dark:bg-gray-900 rounded-t-3xl shadow-[0_-8px_30px_rgb(0,0,0,0.12)] border-t border-gray-200 dark:border-gray-800 max-h-[85vh] overflow-y-auto"
        style="-webkit-overflow-scrolling: touch;"
      >
        <!-- Drag handle -->
        <div class="sticky top-0 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md pt-3 pb-1 flex justify-center z-10">
          <div class="h-1 w-10 rounded-full bg-gray-300 dark:bg-gray-600" />
        </div>

        <div class="px-5 pb-28 space-y-6 pb-safe">
          <div class="flex items-start justify-between">
            <div>
              <h3 class="text-lg font-black text-gray-900 dark:text-white tracking-tight">
                {{ selectedDepartement.properties.departement }}
              </h3>
              <p v-if="selectedDepartement.properties.region && selectedDepartement.properties.region !== selectedDepartement.properties.departement" class="text-xs text-gray-500 font-medium">
                {{ selectedDepartement.properties.region }}
              </p>
            </div>
            <button class="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors" @click="closePanel">
              <UIcon name="i-heroicons-x-mark" class="h-4 w-4 text-gray-400" />
            </button>
          </div>

          <!-- Coalition gagnante -->
          <div
            v-if="selectedDepartement.properties.coalition_gagnante?.name"
            class="rounded-xl px-3 py-2.5"
            :style="{ backgroundColor: (selectedDepartement.properties.coalition_gagnante.color || '#6b7280') + '15' }"
          >
            <div class="flex items-center gap-2">
              <div class="h-3 w-3 rounded-full shrink-0" :style="{ backgroundColor: selectedDepartement.properties.coalition_gagnante.color || '#6b7280' }" />
              <p class="text-xs font-black text-gray-900 dark:text-white">{{ selectedDepartement.properties.coalition_gagnante.name }}</p>
            </div>
            <div v-if="selectedDepartement.properties.coalition_gagnante.voix || selectedDepartement.properties.coalition_gagnante.pourcentage" class="mt-2 ml-5 flex items-center gap-3">
              <span v-if="selectedDepartement.properties.coalition_gagnante.pourcentage" class="text-sm font-black" :style="{ color: selectedDepartement.properties.coalition_gagnante.color || '#6b7280' }">
                {{ formatPercent(selectedDepartement.properties.coalition_gagnante.pourcentage) }}
              </span>
              <span v-if="selectedDepartement.properties.coalition_gagnante.voix" class="text-[10px] text-gray-500">
                {{ formatNumber(selectedDepartement.properties.coalition_gagnante.voix) }} voix
              </span>
            </div>
          </div>

          <!-- Données en grille compact pour mobile -->
          <div class="grid grid-cols-2 gap-2">
            <div v-if="selectedDepartement.properties.voters" class="rounded-lg bg-gray-50 dark:bg-gray-800 p-3">
              <p class="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Électeurs</p>
              <p class="text-sm font-black text-gray-900 dark:text-white mt-0.5">{{ formatNumber(selectedDepartement.properties.voters) }}</p>
            </div>
            <div v-if="selectedDepartement.properties.offices" class="rounded-lg bg-gray-50 dark:bg-gray-800 p-3">
              <p class="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Bureaux</p>
              <p class="text-sm font-black text-gray-900 dark:text-white mt-0.5">{{ formatNumber(selectedDepartement.properties.offices) }}</p>
            </div>
            <div v-if="selectedDepartement.properties.seat" class="rounded-lg bg-gray-50 dark:bg-gray-800 p-3">
              <p class="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Sièges</p>
              <p class="text-sm font-black text-gray-900 dark:text-white mt-0.5">{{ selectedDepartement.properties.seat }}</p>
            </div>
            <div v-if="selectedDepartement.properties.population" class="rounded-lg bg-gray-50 dark:bg-gray-800 p-3">
              <p class="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Population</p>
              <p class="text-sm font-black text-gray-900 dark:text-white mt-0.5">{{ formatNumber(selectedDepartement.properties.population) }}</p>
            </div>
          </div>

          <!-- Participation horaire -->
          <div v-if="selectedDepartement.properties.participation_10h != null || selectedDepartement.properties.participation_12h != null || selectedDepartement.properties.participation_14h != null || selectedDepartement.properties.participation_17h != null">
            <p class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Participation</p>
            <div class="grid grid-cols-4 gap-1.5">
              <div v-for="h in ['10h', '12h', '14h', '17h']" :key="h" class="text-center rounded-lg bg-gray-50 dark:bg-gray-800 py-2 px-1">
                <p class="text-[9px] font-bold text-gray-400 uppercase">{{ h }}</p>
                <p class="text-xs font-black text-gray-900 dark:text-white mt-0.5">
                  {{ formatPercent(selectedDepartement.properties[`participation_${h}`]) }}
                </p>
              </div>
            </div>
          </div>

          <!-- Bouton communes (mobile) -->
          <button
            type="button"
            class="w-full mt-2 flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:opacity-90 transition-opacity"
            @click="navigateToDepartment"
          >
            <UIcon name="i-heroicons-building-office-2" class="h-4 w-4" />
            Voir les communes
          </button>
        </div>
      </div>
    </Transition>

    <!-- Légende -->
    <div class="absolute bottom-4 left-4 z-20" :class="{ 'hidden': selectedDepartement && isMobile }">
      <div class="bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl px-4 py-3 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
        <p class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Départements</p>
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1">
          <div v-for="(color, dept) in DEPT_COLORS" :key="dept" class="flex items-center gap-1.5">
            <div class="h-2.5 w-2.5 rounded-sm shrink-0" :style="{ backgroundColor: color }" />
            <span class="text-[10px] font-semibold text-gray-700 dark:text-gray-300 truncate">{{ dept }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style>
.dept-label {
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
  color: #f9fafb !important;
  font-size: 11px !important;
  font-weight: 800 !important;
  letter-spacing: 0.02em;
  padding: 0 !important;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.6);
  pointer-events: none;
}
.dept-label::before {
  display: none !important;
}
</style>
