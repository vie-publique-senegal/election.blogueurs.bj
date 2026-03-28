<template>
  <div class="min-h-screen bg-gray-50 dark:bg-background pb-20">
    <!-- Breadcrumb hidden on mobile -->
    <div class="hidden sm:block mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-4">
      <UBreadcrumb
        :links="[
          { label: 'Accueil', to: '/', icon: 'i-heroicons-home' },
          { label: 'Actualités' },
        ]"
        class="text-xs"
      />
    </div>

    <!-- Sticky Header -->
    <header
      class="sticky top-20 z-40 border-b border-gray-200 bg-white/90 backdrop-blur-xl shadow-sm dark:border-gray-700 dark:bg-background/90"
    >
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
        <!-- Title + Controls -->
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2.5">
            <UIcon name="i-heroicons-newspaper" class="h-5 w-5 text-primary" />
            <h1
              class="text-lg font-black text-gray-900 dark:text-white uppercase tracking-tight"
            >
              Actualités électorales
            </h1>
            <span
              v-if="totalItems"
              class="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 dark:bg-gray-800/10 text-gray-500 dark:text-gray-400"
            >
              {{ totalItems }}
            </span>
          </div>
          <div class="flex items-center gap-2">
            <!-- Type Filter (desktop) -->
            <div
              v-if="newsCategories.length > 0"
              class="relative hidden sm:block"
            >
              <select
                :value="filterValue"
                class="appearance-none rounded-lg border-0 bg-gray-100 dark:bg-gray-900 py-1.5 pl-3 pr-8 text-xs font-medium text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-primary/40"
                @change="
                  (e) => setCategory((e.target as HTMLSelectElement).value)
                "
              >
                <option
                  value="all"
                  class="bg-white dark:bg-[#0e1110] dark:text-gray-200"
                >
                  Toutes les catégories
                </option>
                <option
                  v-for="cat in newsCategories"
                  :key="cat.slug"
                  :value="cat.slug"
                  class="bg-white dark:bg-[#0e1110] dark:text-gray-200"
                >
                  {{ cat.name }}
                </option>
              </select>
              <UIcon
                name="i-heroicons-chevron-down"
                class="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-gray-400"
              />
            </div>

            <!-- Sort (desktop) -->
            <div class="relative hidden sm:block">
              <select
                :value="sortBy"
                class="appearance-none rounded-lg border-0 bg-gray-100 dark:bg-gray-900 py-1.5 pl-3 pr-8 text-xs font-medium text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-primary/40"
                @change="
                  (e) => setSortBy((e.target as HTMLSelectElement).value)
                "
              >
                <option
                  class="bg-white dark:bg-[#0e1110] dark:text-gray-200"
                  v-for="opt in sortOptions"
                  :key="opt.value"
                  :value="opt.value"
                >
                  {{ opt.label }}
                </option>
              </select>
              <UIcon
                name="i-heroicons-chevron-down"
                class="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-gray-400"
              />
            </div>
            <!-- View Toggle -->
            <div class="flex rounded-lg bg-gray-100 p-0.5 dark:bg-gray-900">
              <button
                type="button"
                :class="[
                  'rounded-md p-1.5 transition-colors',
                  viewMode === 'grid'
                    ? 'bg-white dark:bg-gray-800/10 text-gray-900 dark:text-white shadow-sm'
                    : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300',
                ]"
                aria-label="Vue grille"
                @click="viewMode = 'grid'"
              >
                <UIcon name="i-heroicons-squares-2x2" class="h-4 w-4" />
              </button>
              <button
                type="button"
                :class="[
                  'rounded-md p-1.5 transition-colors',
                  viewMode === 'list'
                    ? 'bg-white dark:bg-gray-800/10 text-gray-900 dark:text-white shadow-sm'
                    : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300',
                ]"
                aria-label="Vue liste"
                @click="viewMode = 'list'"
              >
                <UIcon name="i-heroicons-list-bullet" class="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <!-- Search -->
        <div class="group relative mt-3">
          <div
            class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5"
          >
            <UIcon
              name="i-heroicons-magnifying-glass-20-solid"
              class="h-4 w-4 text-gray-400 group-focus-within:text-primary transition-colors"
            />
          </div>
          <input
            type="search"
            :value="searchQuery"
            placeholder="Rechercher une actualité, un communiqué..."
            class="block w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/10 py-2.5 pl-10 pr-10 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:bg-white dark:focus:bg-gray-800/80 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40 transition-all"
            @input="(e) => setSearchQuery((e.target as HTMLInputElement).value)"
          />
          <button
            v-if="searchQuery"
            type="button"
            class="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            @click="setSearchQuery('')"
          >
            <span
              class="flex h-5 w-5 items-center justify-center rounded-full bg-gray-300 dark:bg-gray-800/10"
            >
              <UIcon
                name="i-heroicons-x-mark-20-solid"
                class="h-3.5 w-3.5 text-gray-600 dark:text-gray-300"
              />
            </span>
          </button>
        </div>

        <!-- Mobile Sort -->
        <div class="mt-2 flex flex-col gap-2 sm:hidden">
          <div class="flex items-center gap-2">
            <!-- Filter Type -->
            <div v-if="newsCategories.length > 0" class="relative flex-1">
              <select
                :value="filterValue"
                class="w-full appearance-none rounded-full border-0 bg-gray-100 dark:bg-gray-900 py-1.5 pl-3 pr-8 text-xs font-medium text-gray-700 dark:text-gray-300 focus:outline-none"
                @change="
                  (e) => setCategory((e.target as HTMLSelectElement).value)
                "
              >
                <option
                  value="all"
                  class="bg-white dark:bg-[#0e1110] dark:text-gray-200"
                >
                  Toutes les catégories
                </option>
                <option
                  v-for="cat in newsCategories"
                  :key="cat.slug"
                  :value="cat.slug"
                  class="bg-white dark:bg-[#0e1110] dark:text-gray-200"
                >
                  {{ cat.name }}
                </option>
              </select>
              <UIcon
                name="i-heroicons-chevron-down"
                class="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-gray-400"
              />
            </div>

            <!-- Sort -->
            <div class="relative flex-1">
              <select
                :value="sortBy"
                class="w-full appearance-none rounded-full border-0 bg-gray-100 dark:bg-gray-900 py-1.5 pl-3 pr-7 text-xs font-medium text-gray-700 dark:text-gray-300 focus:outline-none"
                @change="
                  (e) => setSortBy((e.target as HTMLSelectElement).value)
                "
              >
                <option
                  class="bg-white dark:bg-[#0e1110] dark:text-gray-200"
                  v-for="opt in sortOptions"
                  :key="opt.value"
                  :value="opt.value"
                >
                  {{ opt.label }}
                </option>
              </select>
              <UIcon
                name="i-heroicons-chevron-down"
                class="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-gray-400"
              />
            </div>
          </div>
          <p v-if="totalItems" class="text-xs text-gray-500 dark:text-gray-400">
            {{ totalItems }} article{{ totalItems > 1 ? "s" : "" }}
          </p>
        </div>
      </div>
    </header>

    <main class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6">
      <!-- Results info (desktop) -->
      <p
        v-if="searchQuery && totalItems"
        class="hidden sm:block mb-4 text-xs text-gray-500 dark:text-gray-400"
      >
        {{ totalItems }} résultat{{ totalItems > 1 ? "s" : "" }} pour «
        {{ searchQuery }} »
      </p>

      <!-- Loading Skeleton -->
      <template v-if="loading">
        <div
          v-if="viewMode === 'grid'"
          class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          <div
            v-for="n in 6"
            :key="n"
            class="overflow-hidden rounded-2xl bg-white dark:bg-gray-900 shadow-sm"
          >
            <USkeleton class="aspect-video w-full" />
            <div class="space-y-2 p-4">
              <USkeleton class="h-2.5 w-20" />
              <USkeleton class="h-4 w-full" />
              <USkeleton class="h-4 w-4/5" />
              <USkeleton class="h-2.5 w-28" />
            </div>
          </div>
        </div>
        <div v-else class="space-y-2">
          <div
            v-for="n in 6"
            :key="n"
            class="flex gap-3 rounded-xl bg-white dark:bg-gray-800/10 p-3 shadow-sm"
          >
            <USkeleton class="h-20 w-28 shrink-0 rounded-lg" />
            <div class="flex flex-1 flex-col justify-between py-0.5">
              <div class="space-y-1.5">
                <USkeleton class="h-2.5 w-20" />
                <USkeleton class="h-3.5 w-full" />
                <USkeleton class="h-3.5 w-3/4" />
              </div>
              <USkeleton class="h-2.5 w-24" />
            </div>
          </div>
        </div>
      </template>

      <!-- Error State -->
      <div v-else-if="error" class="py-16 text-center">
        <div
          class="mx-auto max-w-sm rounded-2xl border border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20 p-6"
        >
          <UIcon
            name="i-heroicons-exclamation-triangle"
            class="mx-auto mb-3 h-10 w-10 text-red-500"
          />
          <p class="text-sm font-bold text-red-800 dark:text-red-200">
            Impossible de charger les actualités
          </p>
          <p class="mt-1 text-xs text-red-600 dark:text-red-400">
            Vérifiez votre connexion et réessayez.
          </p>
          <UButton
            color="red"
            variant="soft"
            size="xs"
            class="mt-4"
            icon="i-heroicons-arrow-path"
            @click="refresh()"
            >Réessayer</UButton
          >
        </div>
      </div>

      <!-- Empty State -->
      <div v-else-if="!articles.length" class="py-20 text-center">
        <div
          class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800/10"
        >
          <UIcon name="i-heroicons-newspaper" class="h-8 w-8 text-gray-400" />
        </div>
        <p class="text-sm font-bold text-gray-700 dark:text-gray-300">
          Aucune actualité trouvée
        </p>
        <p class="mt-1 text-xs text-gray-500">
          {{
            searchQuery
              ? "Aucun résultat pour cette recherche."
              : "Aucune actualité disponible pour le moment."
          }}
        </p>
        <UButton
          v-if="searchQuery"
          color="gray"
          variant="soft"
          size="sm"
          class="mt-4"
          @click="setSearchQuery('')"
          >Effacer la recherche</UButton
        >
      </div>

      <!-- Content -->
      <template v-else>
        <!-- Grid View -->
        <div
          v-if="viewMode === 'grid'"
          class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          <NewsCard
            v-for="article in articles"
            :key="article.id"
            :article="article"
          />
        </div>
        <!-- List View -->
        <div v-else class="space-y-2">
          <NuxtLink
            v-for="article in articles"
            :key="article.id"
            :to="`/actualites/${article.slug || article.id}`"
            class="group flex gap-3 rounded-xl bg-white dark:bg-gray-800/10 p-2.5 shadow-sm border border-gray-100 dark:border-gray-700 transition-all hover:shadow-md active:scale-[0.98]"
          >
            <div
              class="h-20 w-28 shrink-0 overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-800/10 sm:h-24 sm:w-32"
            >
              <CmsImage
                v-if="article.cover_image"
                :src="article.cover_image"
                :quality="30"
                :alt="article.title"
                class="h-full w-full object-cover"
                loading="lazy"
              />
              <div
                v-else
                class="flex h-full w-full items-center justify-center"
              >
                <UIcon
                  name="i-heroicons-newspaper"
                  class="h-6 w-6 text-gray-300 dark:text-gray-600"
                />
              </div>
            </div>
            <div class="flex min-w-0 flex-1 flex-col justify-between py-0.5">
              <div>
                <div class="mb-0.5 flex items-center gap-2">
                  <span
                    v-if="article.category?.name"
                    class="text-[9px] font-black uppercase tracking-widest text-primary"
                    >{{ article.category.name }}</span
                  >
                  <span
                    v-if="article.featured"
                    class="text-[9px] font-black uppercase tracking-widest text-accent"
                    >À la une</span
                  >
                </div>
                <h3
                  class="line-clamp-2 text-sm font-semibold leading-snug text-gray-900 dark:text-white group-hover:text-primary transition-colors"
                >
                  {{ article.title }}
                </h3>
              </div>
              <time
                v-if="article.date_published"
                :datetime="article.date_published"
                class="text-[11px] text-gray-400 dark:text-gray-500"
              >
                {{ formatDate(article.date_published) }}
              </time>
            </div>
            <UIcon
              name="i-heroicons-chevron-right"
              class="h-5 w-5 shrink-0 self-center text-gray-300 dark:text-gray-600"
            />
          </NuxtLink>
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
  </div>
</template>

<script setup lang="ts">
import { useNews } from "~/composables/useNews";

const viewMode = ref<"grid" | "list">("list");

const {
  articles,
  loading,
  error,
  refresh,
  currentPage,
  totalPages,
  totalItems,
  searchQuery,
  setCurrentPage,
  setSearchQuery,
  sortBy,
  setSortBy,
  filterValue,
  setFilterValue,
} = useNews({ limit: 12 });

// Fetch categories from CMS
const { data: categoriesData } = await useFetch<{
  data: { name: string; slug: string }[];
}>("/api/news/categories");
const newsCategories = computed(() => categoriesData.value?.data ?? []);

function setCategory(category: string) {
  setFilterValue(category);
  setCurrentPage(1);
}

const sortOptions = [
  { label: "Plus récentes", value: "-date_published" },
  { label: "Plus anciennes", value: "date_published" },
  { label: "A → Z", value: "title" },
  { label: "Z → A", value: "-title" },
];

const formatDate = (dateString: string) => {
  if (!dateString) return "";
  return new Date(dateString).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

useSeoMeta({
  title: "Actualités électorales — Élections Bénin 2026",
  description:
    "Suivez en temps réel l'actualité de l'élection présidentielle du Bénin 2026 : campagne, résultats, communiqués officiels.",
  ogTitle: "Actualités électorales — Élections Bénin 2026",
  ogDescription:
    "Toute l'information sur l'élection présidentielle béninoise de 2026.",
  ogType: 'website',
});

defineOgImageComponent('ElectionBenin', {
  title: 'Actualités Électorales',
  label: 'Actualité',
  meta: 'Bénin 2026',
})

useSchemaOrg([
  defineItemList({
    itemListElement: () => articles.value?.map((a: any, i: number) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: a.title,
      url: `/actualites/${a.slug}`,
    })) ?? [],
  }),
])
</script>
