<template>
  <div class="min-h-screen bg-gray-50 dark:bg-background pb-20">
    <div class="hidden md:block max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
      <UBreadcrumb
        :links="[
          { label: 'Accueil', to: '/', icon: 'i-heroicons-home' },
          { label: 'Guide Électoral' },
        ]"
        class="text-xs"
      />
    </div>

    <!-- Video lightbox YouTube -->
    <Teleport to="body">
      <div
        v-if="selectedVideo"
        style="position:fixed;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.95);"
        @click.self="selectedVideo = null"
      >
        <button
          type="button"
          style="position:absolute;right:16px;top:16px;display:flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:50%;background:rgba(255,255,255,0.1);color:white;border:none;cursor:pointer;"
          @click="selectedVideo = null"
        >
          <UIcon name="i-heroicons-x-mark" class="h-5 w-5" />
        </button>
        <div style="width:92vw;max-width:1100px;">
          <div style="position:relative;width:100%;padding-bottom:56.25%;background:#000;border-radius:16px;overflow:hidden;box-shadow:0 25px 60px rgba(0,0,0,0.8);">
            <iframe
              v-if="getYouTubeVideoId(selectedVideo.url_youtube!)"
              :src="`https://www.youtube.com/embed/${getYouTubeVideoId(selectedVideo.url_youtube!)}?autoplay=1&rel=0`"
              style="position:absolute;inset:0;width:100%;height:100%;border:none;"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowfullscreen
            />
          </div>
          <p style="margin-top:16px;font-size:1rem;font-weight:700;color:white;text-align:center;">{{ selectedVideo.titre }}</p>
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
      <div v-if="availableTypeElections.length > 0" class="flex flex-wrap gap-2 items-center">
        <span class="text-[10px] font-bold uppercase tracking-widest text-gray-400 shrink-0">Type :</span>
        <button
          class="px-3 py-1 rounded-full text-xs font-semibold transition-colors border"
          :class="selectedTypeElection === null
            ? 'bg-primary text-white border-primary'
            : 'bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:border-primary'"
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
            : 'bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:border-primary'"
          @click="selectedTypeElection = type.value"
        >
          {{ type.label }}
        </button>
      </div>

      <div v-if="availableLangues.length > 0" class="flex flex-wrap gap-2 items-center">
        <span class="text-[10px] font-bold uppercase tracking-widest text-gray-400 shrink-0">Langue :</span>
        <button
          class="px-3 py-1 rounded-full text-xs font-semibold transition-colors border"
          :class="selectedLangue === null
            ? 'bg-primary text-white border-primary'
            : 'bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:border-primary'"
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
            : 'bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:border-primary'"
          @click="selectedLangue = langue.value"
        >
          {{ langue.label }}
        </button>
      </div>
    </div>

    <!-- Content area -->
    <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">

      <!-- Loading -->
      <div v-if="displayMode === 'loading'" class="py-6 space-y-3">
        <USkeleton v-for="i in 4" :key="i" class="h-14 w-full rounded-xl" />
      </div>

      <!-- Les deux types → Tabs -->
      <div
        v-else-if="displayMode === 'tabs'"
        class="sticky top-0 z-30 bg-gray-50 dark:bg-background md:relative md:z-auto md:bg-transparent dark:md:bg-transparent"
      >
        <UTabs :items="staticTabs" class="w-full">
          <template #default="{ item, selected }">
            <div class="flex items-center gap-2 relative truncate">
              <UIcon :name="item.iconName" class="w-4 h-4 shrink-0" />
              <span class="truncate text-xs font-bold uppercase tracking-widest">{{ item.label }}</span>
              <span v-if="selected" class="absolute -right-4 w-2 h-2 rounded-full bg-primary" />
            </div>
          </template>

          <template #guide>
            <div class="py-6 max-w-3xl mx-auto">
              <div class="divide-y divide-gray-100 dark:divide-gray-800">
                <UAccordion
                  :items="guideItems.map((item) => ({ label: item.titre, slot: `guide-${item.id}`, icon: 'i-heroicons-document-text' }))"
                  multiple
                >
                  <template #default="{ item, open }">
                    <UButton variant="ghost" color="gray" class="w-full border-b border-gray-100 dark:border-gray-700 rounded-none px-0 py-4">
                      <div class="flex items-center gap-3 w-full">
                        <UIcon name="i-heroicons-document-text" class="w-5 h-5 text-primary shrink-0" />
                        <span class="text-sm font-bold text-gray-900 dark:text-white text-left flex-1">{{ item.label }}</span>
                        <UIcon name="i-heroicons-chevron-down" class="w-4 h-4 text-gray-400 transition-transform duration-200 shrink-0" :class="{ 'rotate-180': open }" />
                      </div>
                    </UButton>
                  </template>
                  <template v-for="entry in guideItems" :key="entry.id" #[`guide-${entry.id}`]>
                      <div class="prose prose-sm prose-primary dark:prose-invert max-w-none px-1 py-4" v-html="renderMarkdown(entry.description)" />
                  </template>
                </UAccordion>
              </div>
            </div>
          </template>

          <template #videos>
            <div class="py-6">
              <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div
                  v-for="entry in videoItems"
                  :key="entry.id"
                  class="group cursor-pointer rounded-xl overflow-hidden bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-lg transition-all duration-300 active:scale-[0.98]"
                  @click="selectedVideo = entry"
                >
                  <div class="relative aspect-video overflow-hidden bg-gray-100 dark:bg-gray-900">
                    <img
                      v-if="getYouTubeVideoId(entry.url_youtube!)"
                      :src="`https://img.youtube.com/vi/${getYouTubeVideoId(entry.url_youtube!)}/maxresdefault.jpg`"
                      :alt="entry.titre"
                      class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                      @error="(e) => ((e.target as HTMLImageElement).src = `https://img.youtube.com/vi/${getYouTubeVideoId(entry.url_youtube!)}/hqdefault.jpg`)"
                    />
                    <div class="absolute inset-0 flex items-center justify-center">
                      <div class="h-10 w-10 rounded-full bg-red-600 flex items-center justify-center shadow-lg opacity-90 group-hover:opacity-100 transition-opacity">
                        <UIcon name="i-heroicons-play-solid" class="w-5 h-5 text-white ml-0.5" />
                      </div>
                    </div>
                  </div>
                  <div class="p-2.5">
                    <h4 class="text-xs font-bold text-gray-900 dark:text-white line-clamp-2 leading-snug">{{ entry.titre }}</h4>
                  </div>
                </div>
              </div>
            </div>
          </template>
        </UTabs>
      </div>

      <!-- Uniquement des articles guide (pas de vidéos) -->
      <div v-else-if="displayMode === 'guide-only'" class="py-6 max-w-3xl mx-auto">
        <div class="divide-y divide-gray-100 dark:divide-gray-800">
          <UAccordion
            :items="guideItems.map((item) => ({ label: item.titre, slot: `guide-${item.id}`, icon: 'i-heroicons-document-text' }))"
            multiple
          >
            <template #default="{ item, open }">
              <UButton variant="ghost" color="gray" class="w-full border-b border-gray-100 dark:border-gray-700 rounded-none px-0 py-4">
                <div class="flex items-center gap-3 w-full">
                  <UIcon name="i-heroicons-document-text" class="w-5 h-5 text-primary shrink-0" />
                  <span class="text-sm font-bold text-gray-900 dark:text-white text-left flex-1">{{ item.label }}</span>
                  <UIcon name="i-heroicons-chevron-down" class="w-4 h-4 text-gray-400 transition-transform duration-200 shrink-0" :class="{ 'rotate-180': open }" />
                </div>
              </UButton>
            </template>
            <template v-for="entry in guideItems" :key="entry.id" #[`guide-${entry.id}`]>
                <div class="prose prose-sm prose-primary dark:prose-invert max-w-none px-1 py-4" v-html="renderMarkdown(entry.description)" />
            </template>
          </UAccordion>
        </div>
      </div>

      <!-- Uniquement des vidéos (pas d'articles guide) -->
      <div v-else-if="displayMode === 'videos-only'" class="py-6">
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div
            v-for="entry in videoItems"
            :key="entry.id"
            class="group cursor-pointer rounded-xl overflow-hidden bg-white dark:bg-gray-800/10 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-lg transition-all duration-300 active:scale-[0.98]"
            @click="selectedVideo = entry"
          >
            <div class="relative aspect-video overflow-hidden bg-gray-100 dark:bg-gray-900">
              <img
                v-if="getYouTubeVideoId(entry.url_youtube!)"
                :src="`https://img.youtube.com/vi/${getYouTubeVideoId(entry.url_youtube!)}/maxresdefault.jpg`"
                :alt="entry.titre"
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
                @error="(e) => ((e.target as HTMLImageElement).src = `https://img.youtube.com/vi/${getYouTubeVideoId(entry.url_youtube!)}/hqdefault.jpg`)"
              />
              <div class="absolute inset-0 flex items-center justify-center">
                <div class="h-10 w-10 rounded-full bg-red-600 flex items-center justify-center shadow-lg opacity-90 group-hover:opacity-100 transition-opacity">
                  <UIcon name="i-heroicons-play-solid" class="w-5 h-5 text-white ml-0.5" />
                </div>
              </div>
            </div>
            <div class="p-2.5">
              <h4 class="text-xs font-bold text-gray-900 dark:text-white line-clamp-2 leading-snug">{{ entry.titre }}</h4>
            </div>
          </div>
        </div>
      </div>

      <!-- Aucun contenu (après chargement) -->
      <div v-else class="flex flex-col items-center py-16 space-y-3">
        <UIcon name="i-heroicons-document-magnifying-glass" class="w-10 h-10 text-gray-300 dark:text-gray-600" />
        <p class="text-sm text-gray-500">Aucun contenu disponible pour le moment.</p>
      </div>

    </div>
  </div>
</template>

<script setup lang="ts">
import type { ElectoralGuideItem } from '~/composables/useElectoralGuide'
import MarkdownIt from 'markdown-it'

const md = new MarkdownIt({ html: true })

const renderMarkdown = (text: string | null | undefined) => {
  if (!text) return ''
  return md.render(text)
}

const { allItems, pending, availableTypeElections, availableLangues } = useElectoralGuide()

const selectedTypeElection = ref<string | null>(null)
const selectedLangue = ref<string | null>(null)

const selectedVideo = ref<ElectoralGuideItem | null>(null)

const staticTabs = [
  { label: 'Guide', slot: 'guide', iconName: 'i-heroicons-book-open' },
  { label: 'Vidéos', slot: 'videos', iconName: 'i-heroicons-video-camera' },
]

function getYouTubeVideoId(url: string): string | null {
  if (!url) return null
  const match = url.match(/(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{11})/)
  return match ? match[1] : null
}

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

const videoItems = computed(() =>
  filteredItems.value.filter((item) => item.url_youtube && item.url_youtube.trim() !== '')
)

/**
 * displayMode détermine le rendu selon le contenu disponible après filtrage :
 * - 'loading'     : fetch en cours
 * - 'tabs'        : guide ET vidéos disponibles → afficher les deux onglets
 * - 'guide-only'  : guide uniquement → accordion direct, pas de tabs
 * - 'videos-only' : vidéos uniquement → grille directe, pas de tabs
 * - 'empty'       : aucun contenu pour les filtres actifs
 */
const displayMode = computed<'loading' | 'tabs' | 'guide-only' | 'videos-only' | 'empty'>(() => {
  if (pending.value) return 'loading'
  const hasGuide = guideItems.value.length > 0
  const hasVideos = videoItems.value.length > 0
  if (hasGuide && hasVideos) return 'tabs'
  if (hasGuide) return 'guide-only'
  if (hasVideos) return 'videos-only'
  return 'empty'
})

useSeoMeta({
  title: 'Guide Électoral — Élections Bénin 2026',
  description: 'Tout savoir sur le processus électoral au Bénin : inscription, vote, système de scrutin et institutions.',
  ogTitle: 'Guide Électoral — Élections Bénin 2026',
  ogDescription: 'Comprendre le processus électoral béninois : inscription sur les listes, déroulement du vote et institutions.',
  ogType: 'website',
})

defineOgImageComponent('ElectionBenin', {
  title: 'Guide Électoral Bénin 2026',
  label: 'Guide Citoyen',
  meta: 'election.blogueurs.bj',
})
</script>
