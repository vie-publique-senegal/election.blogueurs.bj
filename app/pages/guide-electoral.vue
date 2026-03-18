<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-950 pb-20">
    <div class="hidden md:block max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
      <UBreadcrumb
        :links="[
          { label: 'Accueil', to: '/', icon: 'i-heroicons-home' },
          { label: 'Guide Électoral' },
        ]"
        class="text-xs"
      />
    </div>

    <!-- Image lightbox -->
    <Teleport to="body">
      <div
        v-if="selectedImage"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
        @click.self="selectedImage = null"
      >
        <button
          type="button"
          class="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
          @click="selectedImage = null"
        >
          <UIcon name="i-heroicons-x-mark" class="h-5 w-5" />
        </button>
        <div class="text-center max-w-4xl w-full">
          <img
            :src="useCmsFile(selectedImage.medias?.id)"
            :alt="selectedImage.titre"
            class="max-h-[80vh] max-w-full mx-auto rounded-lg object-contain shadow-2xl"
          />
          <p class="mt-3 text-sm font-bold text-white">{{ selectedImage.titre }}</p>
          <p v-if="selectedImage.description" class="mt-1 text-xs text-gray-400 max-w-lg mx-auto line-clamp-2" v-html="selectedImage.description" />
        </div>
      </div>
    </Teleport>

    <!-- Video lightbox -->
    <Teleport to="body">
      <div
        v-if="selectedVideo"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4"
        @click.self="selectedVideo = null"
      >
        <button
          type="button"
          class="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
          @click="selectedVideo = null"
        >
          <UIcon name="i-heroicons-x-mark" class="h-5 w-5" />
        </button>
        <div class="w-full max-w-3xl">
          <div class="aspect-video bg-black rounded-xl overflow-hidden shadow-2xl">
            <video
              :src="useCmsFile(selectedVideo.medias?.id)"
              controls
              autoplay
              class="w-full h-full"
              preload="auto"
            />
          </div>
          <p class="mt-3 text-sm font-bold text-white text-center">{{ selectedVideo.titre }}</p>
        </div>
      </div>
    </Teleport>

    <!-- Hero -->
    <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-6 text-center space-y-3">
      <h1 class="text-3xl sm:text-4xl font-black tracking-tighter text-gray-900 dark:text-white">Guide Électoral</h1>
      <p class="text-sm text-gray-500 font-medium max-w-xl mx-auto">Tout savoir sur le processus électoral au Bénin : inscription, vote, système de scrutin et institutions.</p>
    </div>

    <!-- Filtres -->
    <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-4 space-y-3">
      <!-- Type d'election -->
      <div v-if="availableTypeElections.length > 0" class="flex flex-wrap gap-2 items-center">
        <span class="text-[10px] font-bold uppercase tracking-widest text-gray-400 shrink-0">Type :</span>
        <button
          class="px-3 py-1 rounded-full text-xs font-semibold transition-colors border"
          :class="selectedTypeElection === null
            ? 'bg-primary text-white border-primary'
            : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:border-primary'"
          @click="selectedTypeElection = null"
        >
          Tous
        </button>
        <button
          v-for="type in availableTypeElections"
          :key="type.value"
          class="px-3 py-1 rounded-full text-xs font-semibold transition-colors border"
          :class="selectedTypeElection === type.value
            ? 'bg-primary text-white border-primary'
            : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:border-primary'"
          @click="selectedTypeElection = type.value"
        >
          {{ type.label }}
        </button>
      </div>

      <!-- Langue -->
      <div v-if="availableLangues.length > 0" class="flex flex-wrap gap-2 items-center">
        <span class="text-[10px] font-bold uppercase tracking-widest text-gray-400 shrink-0">Langue :</span>
        <button
          class="px-3 py-1 rounded-full text-xs font-semibold transition-colors border"
          :class="selectedLangue === null
            ? 'bg-primary text-white border-primary'
            : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:border-primary'"
          @click="selectedLangue = null"
        >
          Toutes
        </button>
        <button
          v-for="langue in availableLangues"
          :key="langue.value"
          class="px-3 py-1 rounded-full text-xs font-semibold transition-colors border"
          :class="selectedLangue === langue.value
            ? 'bg-primary text-white border-primary'
            : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:border-primary'"
          @click="selectedLangue = langue.value"
        >
          {{ langue.label }}
        </button>
      </div>
    </div>

    <!-- Tabs -->
    <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 sticky top-0 z-30 bg-gray-50 dark:bg-gray-950 md:relative md:z-auto md:bg-transparent dark:md:bg-transparent">
      <UTabs :items="tabs" class="w-full">
        <template #default="{ item, selected }">
          <div class="flex items-center gap-2 relative truncate">
            <UIcon :name="item.iconName" class="w-4 h-4 shrink-0" />
            <span class="truncate text-xs font-bold uppercase tracking-widest">{{ item.label }}</span>
            <span v-if="selected" class="absolute -right-4 w-2 h-2 rounded-full bg-primary" />
          </div>
        </template>

        <!-- Tab 1: Guide textuel -->
        <template #guide>
          <div class="py-6 max-w-3xl mx-auto">
            <!-- Loading -->
            <div v-if="pending" class="space-y-3">
              <USkeleton v-for="i in 4" :key="i" class="h-14 w-full rounded-xl" />
            </div>

            <!-- Vide -->
            <div v-else-if="guideItems.length === 0" class="flex flex-col items-center py-16 space-y-3">
              <UIcon name="i-heroicons-book-open" class="w-10 h-10 text-gray-300 dark:text-gray-600" />
              <p class="text-sm text-gray-500">Aucun contenu disponible pour ces filtres.</p>
            </div>

            <!-- Accordion dynamique -->
            <div v-else class="divide-y divide-gray-100 dark:divide-gray-800">
              <UAccordion
                :items="guideItems.map((item) => ({ label: item.titre, slot: `guide-${item.id}`, icon: 'i-heroicons-document-text' }))"
                multiple
              >
                <template #default="{ item, open }">
                  <UButton
                    variant="ghost"
                    color="gray"
                    class="w-full border-b border-gray-100 dark:border-gray-800 rounded-none px-0 py-4"
                  >
                    <div class="flex items-center gap-3 w-full">
                      <UIcon name="i-heroicons-document-text" class="w-5 h-5 text-primary shrink-0" />
                      <span class="text-sm font-bold text-gray-900 dark:text-white text-left flex-1">{{ item.label }}</span>
                      <UIcon
                        name="i-heroicons-chevron-down"
                        class="w-4 h-4 text-gray-400 transition-transform duration-200 shrink-0"
                        :class="{ 'rotate-180': open }"
                      />
                    </div>
                  </UButton>
                </template>

                <template v-for="entry in guideItems" :key="entry.id" #[`guide-${entry.id}`]>
                  <div class="prose prose-sm prose-gray dark:prose-invert max-w-none px-1 py-4" v-html="entry.description" />
                </template>
              </UAccordion>
            </div>
          </div>
        </template>

        <!-- Tab 2: Images -->
        <template #images>
          <div class="py-6">
            <!-- Loading -->
            <div v-if="pending" class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              <USkeleton v-for="i in 8" :key="i" class="h-40 w-full rounded-xl" />
            </div>

            <!-- Vide -->
            <div v-else-if="imageItems.length === 0" class="flex flex-col items-center py-16 space-y-3">
              <UIcon name="i-heroicons-photo" class="w-10 h-10 text-gray-300 dark:text-gray-600" />
              <p class="text-sm text-gray-500">Aucune image disponible pour ces filtres.</p>
            </div>

            <!-- Grille d'images -->
            <div v-else class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              <div
                v-for="entry in imageItems"
                :key="entry.id"
                class="group cursor-pointer rounded-xl overflow-hidden bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-lg transition-all duration-300 active:scale-[0.98]"
                @click="selectedImage = entry"
              >
                <div class="aspect-[4/3] overflow-hidden bg-gray-100 dark:bg-gray-700">
                  <CmsImage
                    :src="entry.medias?.id"
                    :alt="entry.titre"
                    class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    width="300"
                    height="225"
                    loading="lazy"
                  />
                </div>
                <div class="p-2.5">
                  <h4 class="text-xs font-bold text-gray-900 dark:text-white line-clamp-2 leading-snug">{{ entry.titre }}</h4>
                </div>
              </div>
            </div>
          </div>
        </template>

        <!-- Tab 3: Vidéos -->
        <template #videos>
          <div class="py-6">
            <!-- Loading -->
            <div v-if="pending" class="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div v-for="i in 6" :key="i" class="rounded-xl overflow-hidden">
                <div class="relative w-full" style="padding-bottom: 56.25%">
                  <USkeleton class="absolute inset-0 w-full h-full" />
                </div>
                <USkeleton class="h-4 w-3/4 mt-2 mb-3 mx-2.5" />
              </div>
            </div>

            <!-- Vide -->
            <div v-else-if="videoItems.length === 0" class="flex flex-col items-center py-16 space-y-4">
              <div class="h-20 w-20 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                <UIcon name="i-heroicons-video-camera" class="w-10 h-10 text-gray-300 dark:text-gray-600" />
              </div>
              <h3 class="text-lg font-bold text-gray-900 dark:text-white">Aucune vidéo disponible</h3>
              <p class="text-sm text-gray-500 max-w-md text-center">Aucune vidéo ne correspond aux filtres sélectionnés.</p>
            </div>

            <!-- Grille de vidéos -->
            <div v-else class="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div
                v-for="entry in videoItems"
                :key="entry.id"
                class="group cursor-pointer rounded-xl overflow-hidden bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-lg transition-all duration-300 active:scale-[0.98]"
                @click="selectedVideo = entry"
              >
                <!-- Thumbnail avec extraction de frame -->
                <VideoThumbnail :src="useCmsFile(entry.medias?.id)" />
                <div class="p-2.5">
                  <h4 class="text-xs font-bold text-gray-900 dark:text-white line-clamp-2 leading-snug">{{ entry.titre }}</h4>
                </div>
              </div>
            </div>
          </div>
        </template>
      </UTabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ElectoralGuideItem } from '~/composables/useElectoralGuide'

const { allItems, pending, availableTypeElections, availableLangues } = useElectoralGuide()

const selectedTypeElection = ref<string | null>(null)
const selectedLangue = ref<string | null>(null)

const selectedImage = ref<ElectoralGuideItem | null>(null)
const selectedVideo = ref<ElectoralGuideItem | null>(null)

const filteredItems = computed(() => {
  return allItems.value.filter((item) => {
    if (selectedTypeElection.value && item.type_election !== selectedTypeElection.value) return false
    if (selectedLangue.value && item.langue !== selectedLangue.value) return false
    return true
  })
})

const guideItems = computed(() =>
  filteredItems.value.filter((item) => item.description && item.description.trim() !== '')
)

const imageItems = computed(() =>
  filteredItems.value.filter((item) => item.medias?.type?.startsWith('image/'))
)

const videoItems = computed(() =>
  filteredItems.value.filter((item) => item.medias?.type?.startsWith('video/'))
)

const tabs = [
  { label: 'Guide', slot: 'guide', iconName: 'i-heroicons-book-open' },
  { label: 'Images', slot: 'images', iconName: 'i-heroicons-photo' },
  { label: 'Vidéos', slot: 'videos', iconName: 'i-heroicons-video-camera' },
]

useSeoMeta({
  title: 'Guide Électoral — Élections Bénin 2026',
  description: 'Tout savoir sur le processus électoral au Bénin : inscription, vote, système de scrutin et institutions.',
  ogTitle: 'Guide Électoral — Élections Bénin 2026',
})
</script>