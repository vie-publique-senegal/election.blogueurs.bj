<template>
  <div class="min-h-screen bg-gray-50 dark:bg-background pb-20">
    <!-- Breadcrumb -->
    <div class="hidden sm:block mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-4">
      <UBreadcrumb
        :links="[
          { label: 'Accueil', to: '/', icon: 'i-heroicons-home' },
          { label: 'Procès-Verbaux' },
        ]"
        class="text-xs"
      />
    </div>

    <!-- Sticky Header -->
    <header class="sticky top-20 z-40 border-b border-gray-200 bg-white/90 backdrop-blur-xl shadow-sm dark:border-gray-700 dark:bg-background/90">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
        <div class="flex items-center justify-between gap-3">
          <!-- Titre -->
          <div class="flex items-center gap-2.5 min-w-0">
            <UIcon name="i-heroicons-document-check" class="h-5 w-5 shrink-0 text-primary" />
            <h1 class="text-lg font-black text-gray-900 dark:text-white uppercase tracking-tight">Procès-Verbaux</h1>
            <span v-if="total" class="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 dark:bg-gray-800/10 text-gray-500 dark:text-gray-400">
              {{ total }}
            </span>
          </div>

          <!-- Actions -->
          <div class="flex items-center gap-2 shrink-0">
            <template v-if="isAuthenticated">
              <UButton
                v-if="activeElection"
                size="xs"
                color="primary"
                icon="i-heroicons-arrow-up-tray"
                class="font-black uppercase tracking-widest hidden sm:flex"
                @click="showUploadModal = true"
              >
                Uploader un PV
              </UButton>
              <UButton
                v-if="activeElection"
                size="xs"
                color="primary"
                icon="i-heroicons-arrow-up-tray"
                class="sm:hidden"
                square
                @click="showUploadModal = true"
              />
              <UButton
                size="xs"
                color="gray"
                variant="ghost"
                icon="i-heroicons-arrow-right-on-rectangle"
                class="hidden sm:flex"
                @click="handleLogout"
              >
                <span class="max-w-[120px] truncate text-xs font-bold">{{ displayName }}</span>
              </UButton>
            </template>
            <template v-else>
              <UButton
                size="xs"
                color="gray"
                variant="soft"
                icon="i-heroicons-lock-closed"
                class="font-black uppercase tracking-widest"
                @click="showLoginModal = true"
              >
                Connexion
              </UButton>
            </template>
          </div>
        </div>

        <!-- Filtres -->
        <div class="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:flex-wrap">
          <!-- Département -->
          <div class="relative">
            <select
              :value="department"
              class="appearance-none rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 py-2.5 pl-3 pr-8 text-sm text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-primary/40 w-full sm:w-auto"
              @change="onDeptChange"
            >
              <option class="bg-white dark:bg-[#0e1110] dark:text-gray-200" value="">Tous les départements</option>
              <option class="bg-white dark:bg-[#0e1110] dark:text-gray-200" v-for="dept in departments" :key="dept" :value="dept">{{ dept }}</option>
            </select>
            <UIcon name="i-heroicons-chevron-down" class="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-gray-400" />
          </div>

          <!-- Commune (cascade) -->
          <div class="relative">
            <select
              :value="municipality"
              :disabled="!department || filterMunicipalities.length === 0"
              class="appearance-none rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 py-2.5 pl-3 pr-8 text-sm text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-primary/40 w-full sm:w-auto disabled:opacity-50"
              @change="(e) => setMunicipality((e.target as HTMLSelectElement).value)"
            >
              <option class="bg-white dark:bg-[#0e1110] dark:text-gray-200" value="">Toutes les communes</option>
              <option class="bg-white dark:bg-[#0e1110] dark:text-gray-200" v-for="m in filterMunicipalities" :key="m" :value="m">{{ m }}</option>
            </select>
            <UIcon name="i-heroicons-chevron-down" class="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-gray-400" />
          </div>

          <!-- Tour -->
          <div class="relative">
            <select
              :value="tour"
              class="appearance-none rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 py-2.5 pl-3 pr-8 text-sm text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-primary/40 w-full sm:w-auto"
              @change="(e) => setTour((e.target as HTMLSelectElement).value)"
            >
              <option class="bg-white dark:bg-[#0e1110] dark:text-gray-200" value="">Tous les tours</option>
              <option class="bg-white dark:bg-[#0e1110] dark:text-gray-200" v-for="t in availableTours" :key="t" :value="t">{{ t === '1' ? '1er tour' : '2ème tour' }}</option>
            </select>
            <UIcon name="i-heroicons-chevron-down" class="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-gray-400" />
          </div>

          <!-- Reset -->
          <UButton
            v-if="hasActiveFilters"
            size="xs"
            color="gray"
            variant="ghost"
            icon="i-heroicons-x-mark"
            @click="resetFilters()"
          >
            Réinitialiser
          </UButton>
        </div>
      </div>
    </header>

    <main class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6">

      <!-- Loading -->
      <template v-if="loading">
        <div class="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
          <div v-for="n in 8" :key="n" class="overflow-hidden rounded-xl bg-white dark:bg-gray-900 shadow-sm">
            <USkeleton class="aspect-[4/3] w-full" />
            <div class="space-y-2 p-3">
              <USkeleton class="h-3 w-full" />
              <USkeleton class="h-3 w-2/3" />
              <USkeleton class="h-2.5 w-1/3" />
            </div>
          </div>
        </div>
      </template>

      <!-- Erreur -->
      <div v-else-if="error" class="py-16 text-center">
        <div class="mx-auto max-w-sm rounded-2xl border border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20 p-6">
          <UIcon name="i-heroicons-exclamation-triangle" class="mx-auto mb-3 h-10 w-10 text-red-500" />
          <p class="text-sm font-bold text-red-800 dark:text-red-200">Impossible de charger les PVs</p>
          <UButton color="red" variant="soft" size="xs" class="mt-4" icon="i-heroicons-arrow-path" @click="refresh()">Réessayer</UButton>
        </div>
      </div>

      <!-- Vide -->
      <div v-else-if="!pvs.length" class="py-20 text-center">
        <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800/10">
          <UIcon name="i-heroicons-document-magnifying-glass" class="h-8 w-8 text-gray-400" />
        </div>
        <p class="text-sm font-bold text-gray-700 dark:text-gray-300">Aucun PV disponible</p>
        <p class="mt-1 text-xs text-gray-500">
          {{ hasActiveFilters ? 'Aucun résultat pour ces filtres.' : 'Aucun procès-verbal publié pour le moment.' }}
        </p>
        <UButton v-if="hasActiveFilters" color="gray" variant="soft" size="sm" class="mt-4" @click="resetFilters()">
          Réinitialiser les filtres
        </UButton>
      </div>

      <!-- Grille -->
      <template v-else>
        <div class="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
          <div
            v-for="pv in pvs"
            :key="pv.id"
            class="group cursor-pointer overflow-hidden rounded-xl bg-white dark:bg-gray-800/10 shadow-sm border border-gray-200 dark:border-gray-700 transition-all hover:shadow-md active:scale-[0.98]"
            @click="openPv(pv)"
          >
            <!-- Thumbnail -->
            <div class="aspect-[4/3] overflow-hidden bg-gray-100 dark:bg-gray-800/10">
              <img
                v-if="pv.image?.id"
                :src="useCmsFile(pv.image.id)"
                :alt="`PV ${pv.municipality} · Bureau ${pv.bureau}`"
                class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                loading="lazy"
              />
              <div v-else class="flex h-full w-full flex-col items-center justify-center gap-2 bg-primary/5">
                <UIcon name="i-heroicons-document-check" class="h-10 w-10 text-primary/40" />
              </div>
            </div>

            <!-- Infos -->
            <div class="p-2.5">
              <div class="mb-1 flex items-center gap-1.5">
                <span
                  class="inline-block text-[9px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded"
                  :class="pv.tour === '2' ? 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400' : 'bg-primary/10 text-primary'"
                >
                  {{ pv.tour === '2' ? '2ème tour' : '1er tour' }}
                </span>
              </div>
              <h3 class="line-clamp-1 text-xs font-semibold leading-snug text-gray-900 dark:text-white group-hover:text-accent">
                {{ pv.municipality }}
              </h3>
              <p class="mt-0.5 text-[10px] text-gray-500 dark:text-gray-400">{{ pv.bureau }}</p>
              <time :datetime="pv.date_created" class="mt-1.5 block text-[10px] text-gray-400 dark:text-gray-500">
                {{ formatDate(pv.date_created) }}
              </time>
            </div>
          </div>
        </div>

        <!-- Pagination -->
        <div v-if="totalPages > 1" class="mt-8 flex justify-center">
          <UPagination
            :model-value="currentPage"
            :total="total"
            :page-count="12"
            size="sm"
            @update:model-value="setCurrentPage"
          />
        </div>
      </template>
    </main>

    <!-- Lightbox image -->
    <Teleport to="body">
      <div
        v-if="selectedPv"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
        @click.self="selectedPv = null"
      >
        <button
          type="button"
          class="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
          @click="selectedPv = null"
        >
          <UIcon name="i-heroicons-x-mark" class="h-5 w-5" />
        </button>
        <div class="text-center">
          <img
            v-if="selectedPv.image?.id"
            :src="useCmsFile(selectedPv.image.id)"
            :alt="`PV ${selectedPv.municipality} · ${selectedPv.bureau}`"
            class="max-h-[85vh] max-w-full rounded-lg object-contain shadow-2xl"
          />
          <p class="mt-3 text-sm font-bold text-white">{{ selectedPv.municipality }} · {{ selectedPv.bureau }}</p>
          <p class="text-xs text-gray-400">{{ selectedPv.tour === '2' ? '2ème tour' : '1er tour' }}</p>
        </div>
      </div>
    </Teleport>

    <!-- Modals -->
    <PvLoginModal v-model="showLoginModal" @success="showLoginModal = false" />
    <PvUploadModal v-model="showUploadModal" @success="refresh(); refreshFilters()" />
  </div>
</template>

<script setup lang="ts">
import type { ElectionPv } from '~/composables/usePvs';

const { isAuthenticated, displayName, checkAuth, logout } = useAuth();
const {
  pvs, loading, error, refresh, total, totalPages,
  currentPage, setCurrentPage,
  department, municipality, tour,
  setDepartment, setMunicipality, setTour,
  hasActiveFilters, resetFilters,
} = usePvs({ limit: 12 });

const showLoginModal = ref(false);
const showUploadModal = ref(false);
const selectedPv = ref<ElectionPv | null>(null);

// Active election (pour conditionner le bouton upload)
const { data: electionData } = useFetch("/api/pvs/active-election");
const activeElection = computed(() => (electionData.value as any)?.data ?? null);

// Départements (pour le filtre)
const { data: filtersData, refresh: refreshFilters } = useFetch("/api/pvs/filters");
const pvFilters = computed(() => (filtersData.value as any)?.data ?? { departments: [], tours: [], municipalitiesByDept: {} });

const departments = computed<string[]>(() => pvFilters.value.departments);
const availableTours = computed<string[]>(() => pvFilters.value.tours);

// Communes en cascade : uniquement celles ayant des PVs dans le département sélectionné
const filterMunicipalities = computed<string[]>(() => {
  if (!department.value) return [];
  return pvFilters.value.municipalitiesByDept[department.value] || [];
});

const onDeptChange = (e: Event) => {
  const val = (e.target as HTMLSelectElement).value;
  setDepartment(val);
  setMunicipality("");
};

onMounted(() => {
  checkAuth();
});

const openPv = (pv: ElectionPv) => {
  if (!pv.image?.id) return;
  selectedPv.value = pv;
};

const handleLogout = async () => {
  await logout();
};

const formatDate = (d: string) => {
  if (!d) return "";
  return new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
};

useSeoMeta({
  title: "Procès-Verbaux électoraux — Élections Bénin 2026",
  description: "Consultez les procès-verbaux officiels des bureaux de vote des élections au Bénin.",
  ogTitle: "Procès-Verbaux — Élections Bénin",
  ogDescription: "Accédez aux procès-verbaux électoraux des bureaux de vote.",
  robots: 'noindex, follow',
});
</script>
