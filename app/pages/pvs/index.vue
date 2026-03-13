<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-950 pb-20">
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
    <header class="sticky top-0 z-40 border-b border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
        <div class="flex items-center justify-between gap-3">
          <!-- Titre -->
          <div class="flex items-center gap-2.5 min-w-0">
            <UIcon name="i-heroicons-document-check" class="h-5 w-5 shrink-0 text-primary" />
            <h1 class="text-lg font-black text-gray-900 dark:text-white uppercase tracking-tight">Procès-Verbaux</h1>
            <span v-if="total" class="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
              {{ total }}
            </span>
          </div>

          <!-- Actions -->
          <div class="flex items-center gap-2 shrink-0">
            <template v-if="isAuthenticated">
              <UButton
                size="xs"
                color="primary"
                icon="i-heroicons-arrow-up-tray"
                class="font-black uppercase tracking-widest hidden sm:flex"
                @click="showUploadModal = true"
              >
                Uploader un PV
              </UButton>
              <UButton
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
        <div class="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
          <!-- Recherche -->
          <div class="group relative flex-1">
            <div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
              <UIcon name="i-heroicons-magnifying-glass-20-solid" class="h-4 w-4 text-gray-400 group-focus-within:text-primary transition-colors" />
            </div>
            <input
              type="search"
              :value="searchQuery"
              placeholder="Rechercher un PV..."
              class="block w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 py-2.5 pl-10 pr-10 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:bg-white dark:focus:bg-gray-800/80 focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
              @input="(e) => setSearchQuery((e.target as HTMLInputElement).value)"
            />
            <button
              v-if="searchQuery"
              type="button"
              class="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600"
              @click="setSearchQuery('')"
            >
              <UIcon name="i-heroicons-x-mark-20-solid" class="h-4 w-4" />
            </button>
          </div>

          <!-- Filtre par élection -->
          <div class="relative">
            <select
              :value="electionId"
              class="appearance-none rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 py-2.5 pl-3 pr-8 text-sm text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-primary/40 w-full sm:w-auto"
              @change="(e) => setElectionId((e.target as HTMLSelectElement).value)"
            >
              <option value="">Toutes les élections</option>
              <option v-for="el in elections" :key="el.id" :value="el.id">
                {{ el.name }} ({{ el.year }})
              </option>
            </select>
            <UIcon name="i-heroicons-chevron-down" class="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-gray-400" />
          </div>
        </div>
      </div>
    </header>

    <main class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6">

      <!-- Loading -->
      <template v-if="loading">
        <div class="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
          <div v-for="n in 8" :key="n" class="overflow-hidden rounded-xl bg-white dark:bg-gray-800 shadow-sm">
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
        <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800">
          <UIcon name="i-heroicons-document-magnifying-glass" class="h-8 w-8 text-gray-400" />
        </div>
        <p class="text-sm font-bold text-gray-700 dark:text-gray-300">Aucun PV disponible</p>
        <p class="mt-1 text-xs text-gray-500">
          {{ searchQuery || electionId ? 'Aucun résultat pour ces filtres.' : 'Aucun procès-verbal publié pour le moment.' }}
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
            class="group cursor-pointer overflow-hidden rounded-xl bg-white dark:bg-gray-800 shadow-sm ring-1 ring-gray-100 dark:ring-gray-700 transition-all hover:shadow-md active:scale-[0.98]"
            @click="openPv(pv)"
          >
            <!-- Thumbnail -->
            <div class="aspect-[4/3] overflow-hidden bg-gray-100 dark:bg-gray-700">
              <CmsImage
                v-if="pv.cover_image"
                :src="pv.cover_image"
                :quality="40"
                :alt="pv.title"
                class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                loading="lazy"
              />
              <img
                v-else-if="pv.file && isImage(pv.file.type)"
                :src="useCmsFile(pv.file.id)"
                :alt="pv.title"
                class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                loading="lazy"
              />
              <div v-else class="flex h-full w-full flex-col items-center justify-center gap-2 bg-primary/5">
                <UIcon name="i-heroicons-document-check" class="h-10 w-10 text-primary/40" />
                <span class="text-[9px] font-black uppercase tracking-widest text-primary/40">PDF</span>
              </div>
            </div>

            <!-- Infos -->
            <div class="p-2.5">
              <span class="mb-1 inline-block text-[9px] font-black uppercase tracking-widest text-accent">PV</span>
              <h3 class="line-clamp-2 text-xs font-semibold leading-snug text-gray-900 dark:text-white group-hover:text-accent sm:text-sm">
                {{ pv.title }}
              </h3>
              <p v-if="pv.description" class="mt-0.5 line-clamp-1 text-[10px] text-gray-400 dark:text-gray-500">
                {{ pv.description }}
              </p>
              <time v-if="pv.publish_date" :datetime="pv.publish_date" class="mt-1.5 block text-[10px] text-gray-400 dark:text-gray-500">
                {{ formatDate(pv.publish_date) }}
              </time>
            </div>
          </div>
        </div>

        <!-- Pagination -->
        <div v-if="totalPages > 1" class="mt-8 flex justify-center">
          <UPagination
            :model-value="currentPage"
            :total="totalPages"
            :page-count="1"
            size="sm"
            @update:model-value="setCurrentPage"
          />
        </div>
      </template>
    </main>

    <!-- Visionneuse image -->
    <Teleport to="body">
      <div
        v-if="selectedPv && selectedPvIsImage"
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
        <img
          v-if="selectedPv.file"
          :src="useCmsFile(selectedPv.file.id)"
          :alt="selectedPv.title"
          class="max-h-[90vh] max-w-full rounded-lg object-contain shadow-2xl"
        />
      </div>
    </Teleport>

    <!-- Visionneuse PDF -->
    <ClientOnly>
      <PdfViewerModal
        v-if="selectedPv && !selectedPvIsImage && selectedPvUrl"
        :src="selectedPvUrl"
        :title="selectedPv.title"
        @close="selectedPv = null"
      />
    </ClientOnly>

    <!-- Modals -->
    <PvLoginModal v-model="showLoginModal" @success="showLoginModal = false" />
    <PvUploadModal v-model="showUploadModal" :elections="elections" @success="refresh()" />
  </div>
</template>

<script setup lang="ts">
import type { Election } from '~/composables/useElections';
import type { Pv } from '~/composables/usePvs';

const { isAuthenticated, displayName, checkAuth, logout } = useAuth();
const {
  pvs, loading, error, refresh, total, totalPages,
  currentPage, setCurrentPage,
  searchQuery, setSearchQuery,
  electionId, setElectionId,
  hasActiveFilters, resetFilters,
} = usePvs({ limit: 12 });

const showLoginModal = ref(false);
const showUploadModal = ref(false);
const selectedPv = ref<Pv | null>(null);

const isImage = (mimeType?: string) =>
  !!mimeType && mimeType.startsWith("image/");

const selectedPvIsImage = computed(() =>
  selectedPv.value ? isImage(selectedPv.value.file?.type) : false
);

const selectedPvUrl = computed(() =>
  selectedPv.value?.file ? useCmsFile(selectedPv.value.file.id) : ""
);

const { data: electionsData } = await useFetch<{ data: Election[] }>("/api/elections");
const elections = computed(() => electionsData.value?.data || []);

onMounted(() => checkAuth());

const openPv = (pv: Pv) => {
  if (!pv.file) return;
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
});
</script>
