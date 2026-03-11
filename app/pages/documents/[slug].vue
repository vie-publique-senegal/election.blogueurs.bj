<template>
  <div class="min-h-screen bg-gray-50 pb-20 dark:bg-gray-950">
    <!-- Breadcrumb (hidden on mobile) -->
    <div class="hidden md:block max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
      <UBreadcrumb
        :links="[
          { label: 'Accueil', to: '/', icon: 'i-heroicons-home' },
          { label: 'Documents', to: '/documents' },
          { label: document?.title || 'Document' },
        ]"
        class="text-xs"
      />
    </div>

    <!-- Sticky Header Mobile -->
    <header class="sticky top-0 z-40 border-b border-gray-100 bg-white/95 backdrop-blur-sm dark:border-gray-800 dark:bg-gray-900/95 md:relative md:border-0 md:bg-transparent md:backdrop-blur-none dark:md:bg-transparent">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center gap-3 py-3 md:hidden">
          <NuxtLink
            to="/documents"
            class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-600 transition-colors hover:bg-gray-200 active:scale-95 dark:bg-gray-800 dark:text-gray-400"
            aria-label="Retour"
          >
            <UIcon name="i-heroicons-arrow-left" class="h-4 w-4" />
          </NuxtLink>
          <div class="min-w-0 flex-1">
            <h1 v-if="document" class="line-clamp-2 text-xs font-semibold leading-tight text-gray-900 dark:text-white">{{ document.title }}</h1>
            <div v-else class="h-4 w-48 bg-gray-200 dark:bg-gray-700 animate-pulse rounded" />
            <p v-if="formattedDate" class="mt-0.5 text-[10px] text-gray-500">{{ formattedDate }}</p>
          </div>
          <div v-if="document?.file" class="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              class="bg-primary hover:bg-primary/90 flex h-8 items-center gap-1 rounded-lg px-2.5 text-[11px] font-medium text-white transition-colors active:scale-95"
              @click="showPdfViewer = true"
            >
              <UIcon name="i-heroicons-eye" class="h-3.5 w-3.5" />
              Lire
            </button>
          </div>
        </div>
      </div>
    </header>

    <!-- Loading state -->
    <div v-if="loading" class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-4">
      <div class="h-6 w-24 bg-gray-200 dark:bg-gray-700 animate-pulse rounded-full" />
      <div class="h-8 w-3/4 bg-gray-200 dark:bg-gray-700 animate-pulse rounded" />
      <div class="h-4 w-1/3 bg-gray-200 dark:bg-gray-700 animate-pulse rounded" />
      <div class="mt-6 h-64 w-full bg-gray-200 dark:bg-gray-700 animate-pulse rounded-xl" />
    </div>

    <!-- Content -->
    <article v-else-if="document" class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <!-- Desktop Header -->
      <header class="hidden md:block mb-6">
        <div class="space-y-3">
          <div class="flex items-center gap-2">
            <span v-if="document.type" class="px-2 py-0.5 bg-accent text-accent-foreground text-[10px] font-bold uppercase rounded-full shadow-sm">{{ document.type }}</span>
            <span v-if="formattedDate" class="text-xs text-gray-400 font-medium">{{ formattedDate }}</span>
          </div>
          <h1 class="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white leading-tight">{{ document.title }}</h1>
          <p v-if="document.description" class="text-sm text-gray-500 leading-relaxed italic border-l-4 border-accent pl-4">{{ document.description }}</p>
        </div>
      </header>

      <div class="grid gap-8 lg:grid-cols-3">
        <!-- Main Column -->
        <div class="lg:col-span-2">
          <!-- Cover Image -->
          <div v-if="document.cover_image" class="mb-6">
            <div class="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100 dark:bg-gray-800 dark:ring-gray-700">
              <CmsImage
                :src="document.cover_image"
                :alt="document.title"
                class="mx-auto w-full max-w-lg object-contain"
                sizes="800px"
              />
            </div>
          </div>

          <!-- Description (mobile only since desktop shows in header) -->
          <div v-if="document.description" class="mb-6 md:hidden">
            <p class="text-sm text-gray-500 leading-relaxed italic border-l-4 border-accent pl-4">{{ document.description }}</p>
          </div>

          <!-- Content HTML -->
          <div v-if="document.content_html" class="prose prose-sm prose-gray max-w-none rounded-xl bg-white p-4 shadow-sm ring-1 ring-gray-100 dark:prose-invert dark:bg-gray-800 dark:ring-gray-700 sm:p-6" v-html="document.content_html" />

          <!-- Inline PDF Viewer -->
          <div v-if="fileUrl" class="mt-8">
            <div class="rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm">
              <div class="flex items-center justify-between px-4 py-2 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                <div class="flex items-center gap-2 text-xs font-medium text-gray-600 dark:text-gray-400">
                  <UIcon name="i-heroicons-document-text" class="h-4 w-4" />
                  Aperçu du document
                </div>
                <div class="flex items-center gap-1.5">
                  <button
                    type="button"
                    class="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-gray-600 hover:bg-gray-200 dark:text-gray-400 dark:hover:bg-gray-800 transition-colors"
                    @click="showPdfViewer = true"
                  >
                    <UIcon name="i-heroicons-arrows-pointing-out" class="h-3.5 w-3.5" />
                    Plein écran
                  </button>
                  <a
                    :href="fileUrl"
                    target="_blank"
                    class="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-gray-600 hover:bg-gray-200 dark:text-gray-400 dark:hover:bg-gray-800 transition-colors"
                  >
                    <UIcon name="i-heroicons-arrow-down-tray" class="h-3.5 w-3.5" />
                    Télécharger
                  </a>
                </div>
              </div>
              <iframe
                :src="fileUrl"
                class="w-full border-0"
                style="height: 600px;"
                :title="document.title"
              />
            </div>
          </div>
        </div>

        <!-- Sidebar Desktop -->
        <aside class="hidden lg:col-span-1 lg:block">
          <div class="sticky top-32 space-y-4">
            <!-- File Actions -->
            <div v-if="document.file" class="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
              <div class="mb-4 flex items-center gap-3">
                <div class="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-800">
                  <UIcon name="i-heroicons-document-text" class="h-5 w-5 text-gray-600 dark:text-gray-400" />
                </div>
                <div class="min-w-0 flex-1">
                  <p class="text-sm font-medium text-gray-900 dark:text-white">Document PDF</p>
                </div>
              </div>
              <button
                type="button"
                class="mb-2 flex w-full items-center justify-center gap-2 rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-gray-800 active:scale-[0.98] dark:bg-white dark:text-gray-900 dark:hover:bg-gray-100"
                @click="showPdfViewer = true"
              >
                <UIcon name="i-heroicons-eye" class="h-4 w-4" />
                Lire le document
              </button>
              <a
                :href="fileUrl"
                target="_blank"
                class="flex w-full items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50 active:scale-[0.98] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                <UIcon name="i-heroicons-arrow-down-tray" class="h-3.5 w-3.5" />
                Télécharger
              </a>
            </div>
            <div v-else class="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
              <div class="flex items-center gap-3 text-gray-400">
                <UIcon name="i-heroicons-document" class="h-5 w-5" />
                <p class="text-sm">Aucun fichier disponible</p>
              </div>
            </div>

            <!-- Partage -->
            <div class="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
              <p class="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-3">Partager</p>
              <ShareButtons :title="document.title" />
            </div>
          </div>
        </aside>
      </div>
    </article>

    <!-- Not found -->
    <div v-else class="max-w-4xl mx-auto px-4 py-16 text-center">
      <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800">
        <UIcon name="i-heroicons-document-magnifying-glass" class="h-8 w-8 text-gray-400" />
      </div>
      <p class="text-sm font-medium text-gray-900 dark:text-white">Document introuvable</p>
      <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">Ce document n'existe pas ou a été supprimé</p>
      <NuxtLink to="/documents" class="inline-block mt-4 bg-primary hover:bg-primary/90 rounded-full px-4 py-2 text-xs font-medium text-white transition-colors active:scale-95">
        Voir tous les documents
      </NuxtLink>
    </div>

    <!-- PDF Viewer Modal (Fullscreen) -->
    <Teleport to="body">
      <div v-if="showPdfViewer && fileUrl" class="fixed inset-0 z-[100] flex flex-col bg-black/90">
        <div class="flex items-center justify-between px-4 py-3 bg-gray-900">
          <h3 class="text-sm font-medium text-white truncate max-w-[70%]">{{ document?.title }}</h3>
          <div class="flex items-center gap-2">
            <a
              :href="fileUrl"
              target="_blank"
              class="flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium text-gray-300 hover:text-white hover:bg-gray-800 transition-colors"
            >
              <UIcon name="i-heroicons-arrow-down-tray" class="h-4 w-4" />
              Télécharger
            </a>
            <button
              type="button"
              class="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
              @click="showPdfViewer = false"
            >
              <UIcon name="i-heroicons-x-mark" class="h-5 w-5" />
            </button>
          </div>
        </div>
        <iframe
          :src="fileUrl"
          class="flex-1 w-full border-0 bg-white"
          :title="document?.title || 'Document PDF'"
        />
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { useDocuments } from '~/composables/useDocuments';

const route = useRoute();
const { document, loading } = useDocuments({ id: route.params.slug as string });

const showPdfViewer = ref(false);

const formatDate = (dateString: string) => {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
};

const formattedDate = computed(() => {
  if (!document.value?.publish_date) return '';
  return formatDate(document.value.publish_date);
});

const fileUrl = computed(() => {
  if (!document.value?.file) return '';
  return useCmsFile(document.value.file);
});

watchEffect(() => {
  if (!document.value) return;
  useSeoMeta({
    title: `${document.value.title} | Documents — Élections Bénin 2026`,
    description: document.value.description || document.value.title,
    ogTitle: document.value.title,
    ogDescription: document.value.description || 'Document officiel des élections du Bénin.',
  });
});
</script>
