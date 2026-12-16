<template>
  <div class="relative w-full h-full min-h-[500px]">

    <div v-if="loading || !geoJsonReady" class="absolute inset-0 z-20 flex items-center justify-center bg-gray-100/80 dark:bg-background/80">
      <div class="text-center space-y-3">
        <div class="h-10 w-10 mx-auto border-4 border-primary border-t-transparent rounded-full animate-spin" />
        <p class="text-sm font-bold text-gray-500 uppercase tracking-widest">Chargement de la carte...</p>
      </div>
    </div>
    <LMap
      ref="mapRef"
      :zoom="currentZoom"
      :center="currentCenter"
      :use-global-leaflet="false"
      :options="{ zoomControl: false, attributionControl: true, minZoom: 6, maxZoom: 10 }"
      class="w-full h-full z-10"
      @ready="onMapReady"
    >
      <LTileLayer
        :url="tileUrl"
        attribution="&copy; <a href=&quot;https://www.openstreetmap.org/copyright&quot; target=&quot;_blank&quot; rel=&quot;noopener&quot;>OpenStreetMap</a> &copy; <a href=&quot;https://carto.com/attributions&quot; target=&quot;_blank&quot; rel=&quot;noopener&quot;>CARTO</a> | LEI Bénin 2026"
        :options="{ maxZoom: 19 }"
      />
      <LControlZoom position="topright" />
      <LGeoJson
        v-if="geoJsonReady"
        :key="`dept-${departementsKey}-${isDark}`"
        :geojson="departementsGeoJson"
        :options="departementsOptions"
      />

      <!-- Layer Communes (filtrées par département) -->
      <LGeoJson
        v-if="selectedDepartement && filteredCommunesGeoJson?.features?.length && communeColorsReady"
        :key="`com-${communesKey}-${selectedDepartement.slug}`"
        :geojson="filteredCommunesGeoJson"
        :options="communesOptions"
      />
    </LMap>

    <div
      v-if="selectedDepartement"
      class="absolute top-4 left-4 z-40 bg-white/95 dark:bg-background/95 backdrop-blur-sm rounded-lg shadow-md border border-gray-200 dark:border-gray-700 px-3 py-2"
    >
      <div class="flex items-center gap-2 text-sm">
        <button
          class="flex items-center gap-1 text-primary hover:text-primary-600 font-medium transition-colors"
          @click="resetToNational"
        >
          <UIcon name="i-heroicons-arrow-left" class="w-4 h-4" />
          <span class="hidden sm:inline">Tous les départements</span>
          <span class="sm:hidden">Retour</span>
        </button>
        <span class="text-gray-300 dark:text-gray-600">|</span>
        <span class="font-bold text-gray-900 dark:text-white uppercase text-xs sm:text-sm">{{ selectedDepartement.nom }}</span>
      </div>
      <NuxtLink
        v-if="!props.minimal"
        :to="mapPath(`departements/${selectedDepartement.slug}`)"
        class="text-xs text-primary hover:underline mt-1 inline-block"
      >
        Voir la fiche complète
        <UIcon name="i-heroicons-arrow-right" class="w-3 h-3 inline" />
      </NuxtLink>
    </div>

    <!-- Légende Départements (quand pas de département sélectionné) -->
    <div
      v-if="!selectedDepartement && geoJsonReady && !loading"
      class="absolute bottom-4 left-4 z-40 bg-white/95 dark:bg-background/95 backdrop-blur-sm rounded-lg shadow-md border border-gray-200 dark:border-gray-700 p-3 max-w-[280px]"
      :class="{ 'max-h-[200px] overflow-y-auto': !isMobile, 'max-h-[140px] overflow-y-auto': isMobile }"
    >
      <div class="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
        Départements
      </div>
      <div class="grid grid-cols-2 gap-x-3 gap-y-1">
        <div
          v-for="dept in props.departements"
          :key="dept.slug"
          class="flex items-center gap-1.5 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 rounded px-1 py-0.5 transition-colors"
          @click="selectDepartementFromLegend(dept)"
        >
          <div
            class="h-2.5 w-2.5 rounded-sm shrink-0"
            :style="{ backgroundColor: getDeptColor(dept.slug) }"
          />
          <span class="text-[10px] font-semibold text-gray-700 dark:text-gray-300 truncate">{{ dept.nom }}</span>
        </div>
      </div>
    </div>

    <!-- Légende Communes (quand département sélectionné) -->
    <div
      v-if="selectedDepartement && !selectedCommune && !loading"
      class="absolute bottom-4 left-4 z-40 bg-white/95 dark:bg-background/95 backdrop-blur-sm rounded-lg shadow-md border border-gray-200 dark:border-gray-700 p-3 max-w-[280px]"
      :class="{ 'max-h-[200px] overflow-y-auto': !isMobile, 'max-h-[140px] overflow-y-auto': isMobile }"
    >
      <div class="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
        Communes - {{ selectedDepartement.nom }}
      </div>
      <div class="grid grid-cols-2 gap-x-3 gap-y-1">
        <div
          v-for="commune in deptCommunes"
          :key="commune.slug"
          class="flex items-center gap-1.5 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 rounded px-1 py-0.5 transition-colors"
          @click="selectCommune(commune)"
        >
          <div
            class="h-2.5 w-2.5 rounded-sm shrink-0"
            :style="{ backgroundColor: communeColorMap[commune.slug] || '#6b7280' }"
          />
          <span class="text-[10px] font-semibold text-gray-700 dark:text-gray-300 truncate">{{ commune.nom }}</span>
        </div>
      </div>
    </div>
    <Transition
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="translate-x-full opacity-0"
      enter-to-class="translate-x-0 opacity-100"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="translate-x-0 opacity-100"
      leave-to-class="translate-x-full opacity-0"
    >
      <div
        v-if="selectedCommune && !isMobile"
        class="absolute top-4 right-4 z-40 w-72 bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden"
      >

        <div
          class="text-white px-4 py-3 relative"
          :style="{ backgroundColor: communeColorMap[selectedCommune.slug] || '#3b82f6' }"
        >
          <button
            class="absolute top-2 right-2 text-white/80 hover:text-white"
            @click="closePopup"
          >
            <UIcon name="i-heroicons-x-mark" class="w-5 h-5" />
          </button>
          <h3 class="font-bold text-base">{{ selectedCommune.nom }}</h3>
          <p class="text-white/80 text-xs">{{ selectedDepartement?.nom || "" }}</p>
        </div>
        <div class="p-4 space-y-4">
          <div class="text-center">
            <div class="text-2xl font-black text-gray-900 dark:text-white">{{ formatNumber(selectedCommune.inscrits) }}</div>
            <div class="text-[10px] text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total inscrits</div>
          </div>

          <div>
            <div class="flex justify-between text-xs mb-1">
              <span class="text-blue-600 font-medium">Hommes {{ (100 - percentFemmes(selectedCommune)).toFixed(1) }}%</span>
              <span class="text-pink-600 font-medium">Femmes {{ percentFemmes(selectedCommune).toFixed(1) }}%</span>
            </div>
            <div class="h-2 bg-pink-200 dark:bg-pink-900 rounded-full overflow-hidden">
              <div class="h-full bg-blue-500 rounded-full" :style="{ width: `${100 - percentFemmes(selectedCommune)}%` }" />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-2 text-center">
            <div class="bg-gray-50 dark:bg-gray-900 rounded-lg p-2">
              <div class="text-lg font-bold text-gray-900 dark:text-white">{{ selectedCommune.nb_arrondissement }}</div>
              <div class="text-[9px] text-gray-500 dark:text-gray-400 uppercase">Arrondts</div>
            </div>
            <div class="bg-gray-50 dark:bg-gray-900 rounded-lg p-2">
              <div class="text-lg font-bold text-gray-900 dark:text-white">{{ formatNumber(selectedCommune.nb_pv) }}</div>
              <div class="text-[9px] text-gray-500 dark:text-gray-400 uppercase">Postes de vote</div>
            </div>
            <div class="bg-gray-50 dark:bg-gray-900 rounded-lg p-2">
              <div class="text-lg font-bold text-gray-900 dark:text-white">{{ formatNumber(selectedCommune.nb_cv) }}</div>
              <div class="text-[9px] text-gray-500 dark:text-gray-400 uppercase">Centres vote</div>
            </div>
            <div class="bg-gray-50 dark:bg-gray-900 rounded-lg p-2">
              <div class="text-lg font-bold text-gray-900 dark:text-white">{{ selectedCommune.nb_villages_quartiers }}</div>
              <div class="text-[9px] text-gray-500 dark:text-gray-400 uppercase">Villages/Qtrs</div>
            </div>
          </div>

          <NuxtLink
            :to="mapPath(`communes/${selectedCommune.slug}`)"
            class="block w-full text-white text-center py-2.5 rounded-lg font-bold text-xs uppercase tracking-wider transition-colors hover:opacity-90"
            :style="{ backgroundColor: communeColorMap[selectedCommune.slug] || '#3b82f6' }"
          >
            Voir les arrondissements
            <UIcon name="i-heroicons-arrow-right" class="w-4 h-4 inline ml-1" />
          </NuxtLink>
        </div>
      </div>
    </Transition>
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="selectedCommune && isMobile"
        class="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm"
        @click="closePopup"
      />
    </Transition>
    <Transition
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="translate-y-full"
      enter-to-class="translate-y-0"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="translate-y-0"
      leave-to-class="translate-y-full"
    >
      <div
        v-if="selectedCommune && isMobile"
        class="fixed bottom-0 left-0 right-0 z-[101] bg-white dark:bg-background rounded-t-3xl shadow-[0_-8px_30px_rgb(0,0,0,0.12)] border-t border-gray-200 dark:border-gray-700 max-h-[85vh] overflow-y-auto"
        style="-webkit-overflow-scrolling: touch;"
      >
        <div class="sticky top-0 bg-white/95 dark:bg-background/95 backdrop-blur-md pt-3 pb-1 flex justify-center z-10">
          <div class="h-1 w-10 rounded-full bg-gray-300 dark:bg-gray-900" />
        </div>

        <div class="px-5 pb-28 space-y-4">

          <div class="flex items-start justify-between">
            <div>
              <h3 class="text-lg font-black text-gray-900 dark:text-white tracking-tight">
                {{ selectedCommune.nom }}
              </h3>
              <p class="text-xs text-gray-500 font-medium">
                {{ selectedDepartement?.nom || "" }}
              </p>
            </div>
            <button class="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors" @click="closePopup">
              <UIcon name="i-heroicons-x-mark" class="h-4 w-4 text-gray-400" />
            </button>
          </div>
          <div class="flex items-center gap-2">
            <div
              class="h-4 w-4 rounded-full"
              :style="{ backgroundColor: communeColorMap[selectedCommune.slug] || '#3b82f6' }"
            />
            <span class="text-sm font-bold text-gray-700 dark:text-gray-300">{{ formatNumber(selectedCommune.inscrits) }} inscrits</span>
          </div>
          <div class="grid grid-cols-2 gap-2">
            <div class="rounded-lg bg-gray-50 dark:bg-gray-900 p-3">
              <p class="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Arrondissements</p>
              <p class="text-sm font-black text-gray-900 dark:text-white mt-0.5">{{ selectedCommune.nb_arrondissement }}</p>
            </div>
            <div class="rounded-lg bg-gray-50 dark:bg-gray-900 p-3">
              <p class="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Postes de vote</p>
              <p class="text-sm font-black text-gray-900 dark:text-white mt-0.5">{{ formatNumber(selectedCommune.nb_pv) }}</p>
            </div>
            <div class="rounded-lg bg-gray-50 dark:bg-gray-900 p-3">
              <p class="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Centres vote</p>
              <p class="text-sm font-black text-gray-900 dark:text-white mt-0.5">{{ formatNumber(selectedCommune.nb_cv) }}</p>
            </div>
            <div class="rounded-lg bg-gray-50 dark:bg-gray-900 p-3">
              <p class="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Villages/Qtrs</p>
              <p class="text-sm font-black text-gray-900 dark:text-white mt-0.5">{{ selectedCommune.nb_villages_quartiers }}</p>
            </div>
          </div>
          <div>
            <div class="flex justify-between text-xs mb-1">
              <span class="text-blue-600 font-medium">Hommes {{ (100 - percentFemmes(selectedCommune)).toFixed(1) }}%</span>
              <span class="text-pink-600 font-medium">Femmes {{ percentFemmes(selectedCommune).toFixed(1) }}%</span>
            </div>
            <div class="h-2 bg-pink-200 dark:bg-pink-900 rounded-full overflow-hidden">
              <div class="h-full bg-blue-500 rounded-full" :style="{ width: `${100 - percentFemmes(selectedCommune)}%` }" />
            </div>
          </div>
          <NuxtLink
            :to="mapPath(`communes/${selectedCommune.slug}`)"
            class="block w-full text-white text-center py-3 rounded-xl font-bold text-sm uppercase tracking-wider transition-colors hover:opacity-90"
            :style="{ backgroundColor: communeColorMap[selectedCommune.slug] || '#3b82f6' }"
          >
            <UIcon name="i-heroicons-building-office-2" class="h-4 w-4 inline mr-2" />
            Voir les arrondissements
          </NuxtLink>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { normalize } from "~/utils/normalize";
import type { LeiDepartement, LeiCommune } from "~/composables/useLeiGeo";

const props = withDefaults(defineProps<{
  departements: LeiDepartement[];
  communes: LeiCommune[];
  minimal?: boolean;
  electionSlug?: string;
}>(), {
  minimal: false,
});

const { activeElectionSlug } = useActiveElection();

const mapPath = (suffix = '') => {
  const base = '/carte-electorale';
  return suffix ? `${base}/${suffix.replace(/^\//, '')}` : base;
};

const DEPT_PROP = "NAME_1";
const COM_PROP = "NAME_2";
const BENIN_CENTER: [number, number] = [9.3, 2.3];
const BENIN_ZOOM = 7;

// Mapping entre les slugs Directus et les noms GeoJSON normalisés
// Départements: GeoJSON utilise "Atakora" et "Kouffo", Directus utilise "atacora" et "couffo"
const DEPT_SLUG_TO_GEOJSON: Record<string, string> = {
  atacora: 'atakora',
  couffo: 'kouffo',
};

const DEPT_GEOJSON_TO_SLUG: Record<string, string> = {
  atakora: 'atacora',
  kouffo: 'couffo',
};

// Communes: mapping des différences entre GeoJSON et Directus
const COMMUNE_SLUG_TO_GEOJSON: Record<string, string> = {
  'ouassa-pehunco': 'pehunco',
  'toukountouna': 'toucountouna',
  'klouekanmey': 'klouekanme',
  'seme-podji': 'seme-kpodji',
  // Djougou dans Directus = djougourural + djougouurbain dans GeoJSON
};

const COMMUNE_GEOJSON_TO_SLUG: Record<string, string> = {
  'pehunco': 'ouassa-pehunco',
  'toucountouna': 'toukountouna',
  'klouekanme': 'klouekanmey',
  'seme-kpodji': 'seme-podji',
  'djougourural': 'djougou',
  'djougouurbain': 'djougou',
};

// Convertir un slug Directus vers le nom GeoJSON normalisé (département)
const toGeoJsonDeptSlug = (directusSlug: string): string => {
  return DEPT_SLUG_TO_GEOJSON[directusSlug] || directusSlug;
};

// Convertir un nom GeoJSON normalisé vers le slug Directus (département)
const toDirectusDeptSlug = (geoJsonSlug: string): string => {
  return DEPT_GEOJSON_TO_SLUG[geoJsonSlug] || geoJsonSlug;
};

// Convertir un slug Directus vers le nom GeoJSON normalisé (commune)
const toGeoJsonCommuneSlug = (directusSlug: string): string => {
  return COMMUNE_SLUG_TO_GEOJSON[directusSlug] || directusSlug;
};

// Convertir un nom GeoJSON normalisé vers le slug Directus (commune)
const toDirectusCommuneSlug = (geoJsonSlug: string): string => {
  return COMMUNE_GEOJSON_TO_SLUG[geoJsonSlug] || geoJsonSlug;
};

// Couleurs distinctes par département (clés = slugs Directus)
const DEPT_COLORS: Record<string, string> = {
  alibori: '#2563eb',
  atacora: '#059669',
  atlantique: '#d97706',
  borgou: '#dc2626',
  collines: '#7c3aed',
  donga: '#0891b2',
  couffo: '#be185d',
  littoral: '#ea580c',
  mono: '#4f46e5',
  oueme: '#16a34a',
  plateau: '#ca8a04',
  zou: '#9333ea',
};

// Palette de couleurs pour les communes
const COMMUNE_COLORS = [
  '#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16',
  '#22c55e', '#10b981', '#14b8a6', '#06b6d4', '#0ea5e9',
  '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7', '#d946ef',
  '#ec4899', '#f43f5e', '#64748b', '#78716c', '#71717a',
];

// Mode sombre
const colorMode = useColorMode();
const isDark = computed(() => colorMode.value === 'dark');

// Clé CARTO (publique par nature : elle figure dans chaque URL de tuile).
// Protégée par restriction de domaine dans le tableau de bord CARTO.
const cartoKey = useRuntimeConfig().public.cartoKey;
const tileUrl = computed(() => {
  const style = isDark.value ? 'dark_all' : 'light_all';
  const key = cartoKey ? `?key=${encodeURIComponent(cartoKey)}` : '';
  return `https://{s}.basemaps.cartocdn.com/${style}/{z}/{x}/{y}{r}.png${key}`;
});

// Mobile detection
const isMobile = ref(false);

// État
const mapRef = ref<any>(null);
const loading = ref(true);
const selectedDepartement = ref<LeiDepartement | null>(null);
const selectedCommune = ref<LeiCommune | null>(null);
const currentCenter = ref<[number, number]>(BENIN_CENTER);
const currentZoom = ref(BENIN_ZOOM);
const communeColorsReady = ref(false);

// Keys pour forcer le re-render des layers GeoJSON
const departementsKey = ref(0);
const communesKey = ref(0);

const { percentFemmes, formatNumber } = useLeiGeo();
const { getFeatureBounds } = useGeoJson();

// GeoJSON data (chargé via $fetch dans onMounted pour ClientOnly)
const departementsGeoJson = ref<{ type: 'FeatureCollection'; features: any[] }>({ type: 'FeatureCollection', features: [] });
const communesGeoJson = ref<{ type: 'FeatureCollection'; features: any[] }>({ type: 'FeatureCollection', features: [] });
const geoJsonReady = ref(false);

// Charger les GeoJSON au montage du composant (client-only)
onMounted(async () => {
  // Mobile detection
  isMobile.value = window.innerWidth < 768;
  window.addEventListener('resize', () => {
    isMobile.value = window.innerWidth < 768;
  });

  // Charger les GeoJSON en parallèle
  try {
    const [depts, communes] = await Promise.all([
      $fetch('/api/geojson/departements'),
      $fetch('/api/geojson/communes'),
    ]);
    departementsGeoJson.value = depts;
    communesGeoJson.value = communes;
    geoJsonReady.value = true;
  } catch (error) {
    console.error('Erreur chargement GeoJSON:', error);
  }
});

// Map des couleurs des communes (pré-calculée)
const communeColorMap = reactive<Record<string, string>>({});

// Communes du département sélectionné
const deptCommunes = computed(() => {
  if (!selectedDepartement.value) return [];
  return props.communes.filter(c => c.departement_slug === selectedDepartement.value!.slug);
});

// GeoJSON filtré pour les communes du département sélectionné
const filteredCommunesGeoJson = computed(() => {
  if (!selectedDepartement.value || !communesGeoJson.value) return null;

  const deptGeoSlug = toGeoJsonDeptSlug(selectedDepartement.value.slug);
  return {
    type: "FeatureCollection" as const,
    features: communesGeoJson.value.features.filter((f: any) => {
      const featureDeptSlug = normalize(f.properties[DEPT_PROP] || "");
      return featureDeptSlug === deptGeoSlug;
    }),
  };
});

// Helper pour obtenir la couleur du département
const getDeptColor = (slug: string): string => {
  return DEPT_COLORS[slug] || '#6b7280';
};

// Pré-calculer les couleurs des communes quand le département change
watch(selectedDepartement, (dept) => {
  communeColorsReady.value = false;
  // Nettoyer les anciennes couleurs
  Object.keys(communeColorMap).forEach(key => delete communeColorMap[key]);

  if (dept) {
    const deptCommunesList = props.communes.filter(c => c.departement_slug === dept.slug);
    deptCommunesList.forEach((commune, index) => {
      communeColorMap[commune.slug] = COMMUNE_COLORS[index % COMMUNE_COLORS.length] || '#6b7280';
    });
    communesKey.value++;
    // Attendre un tick pour que les couleurs soient prêtes
    nextTick(() => {
      communeColorsReady.value = true;
    });
  }
}, { immediate: true });
const departementsOptions = computed(() => ({
  style: (feature: any) => {
    const geoSlug = normalize(feature.properties[DEPT_PROP] || "");
    const directusSlug = toDirectusDeptSlug(geoSlug);
    const isSelected = selectedDepartement.value?.slug === directusSlug;
    const color = getDeptColor(directusSlug);

    return {
      fillColor: color,
      weight: isSelected ? 3 : 1.5,
      opacity: 1,
      color: isSelected ? '#ffffff' : 'rgba(255,255,255,0.5)',
      fillOpacity: selectedDepartement.value ? (isSelected ? 0.9 : 0.25) : 0.85,
    };
  },
  onEachFeature: (feature: any, layer: any) => {
    const geoSlug = normalize(feature.properties[DEPT_PROP] || "");
    const directusSlug = toDirectusDeptSlug(geoSlug);
    const dept = props.departements.find((d) => d.slug === directusSlug);
    const color = getDeptColor(directusSlug);

    // Appliquer le style immédiatement
    layer.setStyle({
      fillColor: color,
      weight: 1.5,
      opacity: 1,
      color: 'rgba(255,255,255,0.5)',
      fillOpacity: 0.85,
    });

    // Label permanent avec le nom du département
    if (dept) {
      layer.bindTooltip(dept.nom, {
        permanent: true,
        direction: 'center',
        className: 'dept-label',
      });
    }

    layer.on({
      click: () => {
        if (dept) {
          selectedDepartement.value = dept;
          selectedCommune.value = null;
          departementsKey.value++;

          // Zoom sur le département
          if (mapRef.value?.leafletObject) {
            const bounds = layer.getBounds();
            mapRef.value.leafletObject.flyToBounds(bounds, { padding: [40, 40], duration: 0.8 });
          }
        }
      },
      mouseover: (e: any) => {
        if (!selectedDepartement.value) {
          e.target.setStyle({
            weight: 3,
            color: '#ffffff',
            fillOpacity: 1,
          });
          e.target.bringToFront();
        }
      },
      mouseout: (e: any) => {
        if (!selectedDepartement.value) {
          e.target.setStyle({
            weight: 1.5,
            color: 'rgba(255,255,255,0.5)',
            fillOpacity: 0.85,
          });
        }
      },
    });
  },
}));
const communesOptions = computed(() => ({
  style: (feature: any) => {
    const geoSlug = normalize(feature.properties[COM_PROP] || "");
    const directusSlug = toDirectusCommuneSlug(geoSlug);
    const color = communeColorMap[directusSlug] || '#6b7280';

    return {
      fillColor: color,
      weight: 2,
      opacity: 1,
      color: "#fff",
      fillOpacity: 0.85,
    };
  },
  onEachFeature: (feature: any, layer: any) => {
    const geoSlug = normalize(feature.properties[COM_PROP] || "");
    const directusSlug = toDirectusCommuneSlug(geoSlug);
    const commune = props.communes.find((c) => c.slug === directusSlug);
    const color = communeColorMap[directusSlug] || '#6b7280';

    // Appliquer le style immédiatement
    layer.setStyle({
      fillColor: color,
      weight: 2,
      opacity: 1,
      color: "#fff",
      fillOpacity: 0.85,
    });

    // Label permanent avec le nom de la commune
    if (commune) {
      layer.bindTooltip(commune.nom, {
        permanent: true,
        direction: 'center',
        className: 'commune-label',
      });
    }

    layer.on({
      click: () => {
        if (commune) {
          selectedCommune.value = commune;
        }
      },
      mouseover: (e: any) => {
        e.target.setStyle({
          fillOpacity: 1,
          weight: 3,
        });
        e.target.bringToFront();
      },
      mouseout: (e: any) => {
        e.target.setStyle({
          fillOpacity: 0.85,
          weight: 2,
        });
      },
    });
  },
}));

// Actions
const selectDepartementFromLegend = (dept: LeiDepartement) => {
  selectedDepartement.value = dept;
  selectedCommune.value = null;
  departementsKey.value++;

  // Trouver les bounds du département dans le GeoJSON
  const geoSlug = toGeoJsonDeptSlug(dept.slug);
  if (mapRef.value?.leafletObject && departementsGeoJson.value) {
    const feature = departementsGeoJson.value.features.find((f: any) =>
      normalize(f.properties[DEPT_PROP] || "") === geoSlug
    );
    if (feature) {
      const bounds = getFeatureBounds(feature);
      if (bounds) {
        mapRef.value.leafletObject.flyToBounds(bounds, { padding: [40, 40], duration: 0.8 });
      }
    }
  }
};

const selectCommune = (commune: LeiCommune) => {
  selectedCommune.value = commune;
};

const resetToNational = () => {
  selectedDepartement.value = null;
  selectedCommune.value = null;
  departementsKey.value++;

  if (mapRef.value?.leafletObject) {
    mapRef.value.leafletObject.flyTo(BENIN_CENTER, BENIN_ZOOM, { duration: 0.8 });
  }
};

const closePopup = () => {
  selectedCommune.value = null;
};

const onMapReady = () => {
  loading.value = false;
};
</script>

<style>
/* Labels permanents des départements */
.dept-label {
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
  color: #ffffff !important;
  font-size: 11px !important;
  font-weight: 700;
  letter-spacing: 0.02em;
  padding: 0 !important;
  text-shadow:
    0 1px 2px rgba(0, 0, 0, 0.8),
    0 0 4px rgba(0, 0, 0, 0.5),
    1px 1px 2px rgba(0, 0, 0, 0.6);
  pointer-events: none;
}

.dept-label::before {
  display: none !important;
}

/* Labels permanents des communes */
.commune-label {
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
  color: #ffffff !important;
  font-size: 10px !important;
  font-weight: 600;
  letter-spacing: 0.01em;
  padding: 0 !important;
  text-shadow:
    0 1px 2px rgba(0, 0, 0, 0.8),
    0 0 4px rgba(0, 0, 0, 0.5),
    1px 1px 2px rgba(0, 0, 0, 0.6);
  pointer-events: none;
}

.commune-label::before {
  display: none !important;
}
</style>

