<template>
  <div class="min-h-screen bg-gray-50 pb-20 dark:bg-background">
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
    <header class="sticky top-0 z-40 border-b border-gray-100 bg-white/95 backdrop-blur-sm dark:border-gray-700 dark:bg-background/95 md:relative md:border-0 md:bg-transparent md:backdrop-blur-none dark:md:bg-transparent">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center gap-3 py-3 md:hidden">
          <button
            @click="$router.back()"
            class="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white text-gray-600 shadow-sm ring-1 ring-gray-100 transition-all hover:bg-gray-50 hover:shadow active:scale-95 dark:bg-gray-800/50 dark:text-gray-300 dark:ring-gray-700/50"
            aria-label="Retour"
          >
            <UIcon name="i-heroicons-arrow-left" class="h-5 w-5" />
          </button>
          <div class="min-w-0 flex-1">
            <h1 v-if="document" class="line-clamp-2 text-xs font-semibold leading-tight text-gray-900 dark:text-white">{{ document.title }}</h1>
            <div v-else class="h-4 w-48 bg-gray-200 dark:bg-gray-800/10 animate-pulse rounded" />
            <p v-if="formattedDate" class="mt-0.5 text-[10px] text-gray-500">{{ formattedDate }}</p>
          </div>
          <div v-if="document?.file" class="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              class="bg-accent hover:bg-accent/90 flex h-8 items-center gap-1 rounded-lg px-2.5 text-[11px] font-bold text-accent-foreground transition-colors active:scale-95"
              @click="showPdfViewer = true"
            >
              <UIcon name="i-heroicons-eye" class="h-3.5 w-3.5" />
              Lire
            </button>
          </div>
        </div>
      </div>
    </header>

    <!-- Page-level error fallback -->
    <div v-if="pageError" class="max-w-4xl mx-auto px-4 py-16 text-center">
      <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 dark:bg-red-900/20">
        <UIcon name="i-heroicons-exclamation-triangle" class="h-8 w-8 text-red-400" />
      </div>
      <p class="text-sm font-medium text-gray-900 dark:text-white">Impossible d'afficher ce document</p>
      <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">{{ pageError }}</p>
      <NuxtLink to="/documents" class="inline-block mt-4 bg-primary hover:bg-primary/90 rounded-full px-4 py-2 text-xs font-medium text-white transition-colors active:scale-95">
        Voir tous les documents
      </NuxtLink>
    </div>

    <!-- Loading state -->
    <div v-else-if="loading" class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-4">
      <div class="h-6 w-24 bg-gray-200 dark:bg-gray-800/10 animate-pulse rounded-full" />
      <div class="h-8 w-3/4 bg-gray-200 dark:bg-gray-800/10 animate-pulse rounded" />
      <div class="h-4 w-1/3 bg-gray-200 dark:bg-gray-800/10 animate-pulse rounded" />
      <div class="mt-6 h-64 w-full bg-gray-200 dark:bg-gray-800/10 animate-pulse rounded-xl" />
    </div>

    <!-- Content -->
    <article v-else-if="!pageError && document" class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <!-- Desktop Header -->
      <header class="hidden md:block mb-6">
        <div class="space-y-3">
          <div class="flex items-center gap-2">
            <span v-if="formattedDate" class="text-xs text-gray-400 font-medium">Publié le {{ formattedDate }}</span>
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
            <div class="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100 dark:bg-gray-800/10 dark:ring-gray-700">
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
          <div v-if="renderedContent" class="prose-document rounded-xl bg-white p-4 shadow-sm ring-1 ring-gray-100 dark:bg-gray-800/10 dark:ring-gray-700 sm:p-6" v-html="renderedContent" />

          <!-- Inline PDF Viewer -->
          <ClientOnly>
            <div v-if="fileUrl" class="mt-8">
              <PdfViewerInline
                :src="fileUrl"
                max-height="700px"
                @open-fullscreen="showPdfViewer = true"
              />
            </div>
          </ClientOnly>
        </div>

        <!-- Sidebar Desktop -->
        <aside class="hidden lg:col-span-1 lg:block">
          <div class="sticky top-32 space-y-4">
            <!-- File Actions -->
            <div v-if="document.file" class="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-background">
              <div class="mb-4 flex items-center gap-3">
                <div class="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-800/10">
                  <UIcon name="i-heroicons-document-text" class="h-5 w-5 text-gray-600 dark:text-gray-400" />
                </div>
                <div class="min-w-0 flex-1">
                  <p class="text-sm font-medium text-gray-900 dark:text-white">Document PDF</p>
                </div>
              </div>
              <button
                type="button"
                class="mb-2 flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-bold text-accent-foreground transition-colors hover:bg-accent/90 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 active:scale-[0.98]"
                @click="showPdfViewer = true"
              >
                <UIcon name="i-heroicons-eye" class="h-4 w-4" />
                Lire le document
              </button>
              <a
                :href="fileUrl"
                target="_blank"
                class="flex w-full items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50 active:scale-[0.98] dark:border-gray-700 dark:bg-gray-800/10 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                <UIcon name="i-heroicons-arrow-down-tray" class="h-3.5 w-3.5" />
                Télécharger
              </a>
            </div>
            <div v-else class="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-background">
              <div class="flex items-center gap-3 text-gray-400">
                <UIcon name="i-heroicons-document" class="h-5 w-5" />
                <p class="text-sm">Aucun fichier disponible</p>
              </div>
            </div>

            <!-- Partage -->
            <div class="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-background">
              <p class="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-3">Partager</p>
              <ShareButtons :title="document.title" />
            </div>
          </div>
        </aside>
      </div>

      <!-- Documents similaires -->
      <section v-if="relatedDocuments.length > 0" class="mt-16 border-t border-gray-200 pt-12 dark:border-gray-700">
        <h2 class="mb-6 text-2xl font-bold text-gray-900 dark:text-white">
          Documents similaires
        </h2>
        <div class="flex overflow-x-auto gap-4 pb-4 sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:overflow-visible sm:pb-0 snap-x snap-mandatory hide-scrollbar">
          <NuxtLink
            v-for="related in relatedDocuments"
            :key="related.id"
            :to="`/documents/${related.slug || related.id}`"
            class="snap-start shrink-0 w-[240px] sm:w-auto group overflow-hidden rounded-xl bg-white dark:bg-gray-800/10 shadow-sm border border-gray-100 dark:border-gray-700 transition-all hover:shadow-md active:scale-[0.98]"
          >
            <div class="aspect-[4/3] overflow-hidden bg-gray-100 dark:bg-gray-800/10">
              <CmsImage
                v-if="related.cover_image"
                :src="related.cover_image"
                :quality="40"
                :alt="related.title"
                class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                loading="lazy"
              />
              <div v-else class="flex h-full w-full items-center justify-center">
                <UIcon name="i-heroicons-document-text" class="h-10 w-10 text-gray-300 dark:text-gray-600" />
              </div>
            </div>
            <div class="p-3">
              <span v-if="related.type" class="mb-1 inline-block truncate max-w-full text-[9px] font-black uppercase tracking-widest text-accent">{{ formatType(related.type) }}</span>
              <h3 class="line-clamp-2 text-xs font-semibold leading-snug text-gray-900 dark:text-white group-hover:text-accent sm:text-sm">{{ related.title }}</h3>
              <time v-if="related.publish_date" :datetime="related.publish_date" class="mt-1.5 block text-[10px] text-gray-400 dark:text-gray-500">
                {{ formatDate(related.publish_date) }}
              </time>
            </div>
          </NuxtLink>
        </div>
      </section>
    </article>

    <!-- Not found -->
    <div v-else-if="!pageError" class="max-w-4xl mx-auto px-4 py-16 text-center">
      <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800/10">
        <UIcon name="i-heroicons-document-magnifying-glass" class="h-8 w-8 text-gray-400" />
      </div>
      <p class="text-sm font-medium text-gray-900 dark:text-white">Document introuvable</p>
      <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">Ce document n'existe pas ou a été supprimé</p>
      <NuxtLink to="/documents" class="inline-block mt-4 bg-primary hover:bg-primary/90 rounded-full px-4 py-2 text-xs font-medium text-white transition-colors active:scale-95">
        Voir tous les documents
      </NuxtLink>
    </div>

    <!-- PDF Viewer Modal (Fullscreen) -->
    <ClientOnly>
      <PdfViewerModal
        v-if="showPdfViewer && fileUrl"
        :src="fileUrl"
        :title="document?.title || 'Document PDF'"
        @close="showPdfViewer = false"
      />
    </ClientOnly>

    <ScrollToTopButton />
  </div>
</template>

<script setup lang="ts">
import { useDocuments, useRelatedDocuments } from '~/composables/useDocuments';

const route = useRoute();

const pageError = ref<string | null>(null);
onErrorCaptured((err) => {
  pageError.value = 'Une erreur inattendue s\'est produite lors du chargement de ce document.';
  console.error('[documents/[slug]]', err);
  return false;
});

const { document, loading } = useDocuments({ id: route.params.slug as string });

const { documents: relatedDocuments } = useRelatedDocuments(
  computed(() => (document.value as any)?.type),
  computed(() => document.value?.id),
  3
);

const showPdfViewer = ref(false);

const formatType = (type: string) => {
  return type.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
};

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
  const slug = document.value.slug || 'document'
  return `${useCmsFile(document.value.file)}/${slug}.pdf`
});

const { origin } = useRequestURL()

// Decode HTML entities if the content was stored escaped, and fix inline image URLs
const renderedContent = computed(() => {
  const doc = document.value as any;
  const html = doc?.content_html;
  if (!html) return '';
  let processed = html;
  // If content contains visible HTML entity-encoded tags, decode them
  if (html.includes('&lt;') || html.includes('&gt;')) {
    processed = processed
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'");
  }
  // Reroute les images Directus (/assets/UUID) vers le proxy Nuxt (/cms/UUID)
  return processed.replace(
    /src="(?:https?:\/\/[^"]*\/assets\/|\/assets\/)([^"?&]+)([^"]*)"/g,
    `src="${origin}/cms/$1$2"`
  )
});

useSeoMeta({
  title: () => document.value
    ? `${document.value.title} | Documents — Élections Bénin 2026`
    : 'Documents — Élections Bénin 2026',
  description: () => document.value?.description || document.value?.title || '',
  ogTitle: () => document.value?.title || '',
  ogDescription: () => document.value?.description || 'Document officiel des élections du Bénin.',
  ogType: 'article',
  author: 'Guide Électoral Bénin',
})

useSchemaOrg([
  defineArticle({
    name: () => document.value?.title,
    description: () => document.value?.description || document.value?.title,
    datePublished: () => document.value?.publish_date,
  }),
  defineBreadcrumb({
    itemListElement: [
      { name: 'Accueil', item: '/' },
      { name: 'Documents', item: '/documents' },
      { name: () => document.value?.title || 'Document' },
    ],
  }),
])

defineOgImageComponent('ElectionBenin', {
  title: () => document.value?.title || '',
  label: () => (document.value as any)?.type || 'Document',
  meta: () => formattedDate.value,
})

useHead(
  () => {
    if (!document.value?.cover_image) return {}
    const slug = document.value.slug || 'document'
    const img = `${origin}/cms/${document.value.cover_image}/${slug}.jpg?width=1200&height=630&fit=cover&format=jpg`
    return {
      meta: [
        { property: 'og:image', content: img },
        { name: 'twitter:image', content: img },
        { name: 'twitter:image:src', content: img },
      ],
    }
  },
  { tagPriority: 'critical' }
)
</script>

<style scoped>
.prose-document {
  @apply text-sm leading-relaxed text-gray-700 dark:text-gray-300;
}
.prose-document :deep(h1),
.prose-document :deep(h2),
.prose-document :deep(h3),
.prose-document :deep(h4),
.prose-document :deep(h5),
.prose-document :deep(h6) {
  @apply font-bold text-gray-900 dark:text-white mt-4 mb-1.5;
}
.prose-document :deep(h1) { @apply text-xl; }
.prose-document :deep(h2) { @apply text-lg; }
.prose-document :deep(h3) { @apply text-base; }
.prose-document :deep(p) {
  @apply my-1.5;
}
.prose-document :deep(ul),
.prose-document :deep(ol) {
  @apply my-1.5 pl-5;
}
.prose-document :deep(li) {
  @apply my-0.5;
}
.prose-document :deep(a) {
  @apply text-blue-600 dark:text-blue-400 underline;
}
.prose-document :deep(blockquote) {
  @apply border-l-4 border-gray-300 dark:border-gray-600 pl-3 my-2 italic text-gray-500 dark:text-gray-400;
}
.prose-document :deep(hr) {
  @apply my-3 border-gray-200 dark:border-gray-700;
}
.prose-document :deep(strong) {
  @apply font-semibold text-gray-900 dark:text-white;
}

.hide-scrollbar::-webkit-scrollbar {
  display: none;
}
.hide-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
