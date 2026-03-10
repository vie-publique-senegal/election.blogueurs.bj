<template>
  <div class="py-12 px-4 sm:px-6 lg:px-8 mx-auto max-w-4xl space-y-8">
    <!-- Breadcrumb -->
    <UBreadcrumb
      :links="[
        { label: 'Accueil', to: '/', icon: 'i-heroicons-home' },
        { label: 'Documents', to: '/documents' },
        { label: document?.title || 'Document' },
      ]"
      class="pt-2 text-xs"
    />

    <div v-if="loading" class="space-y-4">
      <div class="h-10 w-3/4 bg-gray-200 dark:bg-gray-800 animate-pulse rounded" />
      <div class="h-60 w-full bg-gray-200 dark:bg-gray-800 animate-pulse rounded" />
      <div class="space-y-6 mt-12">
        <div class="h-4 w-full bg-gray-200 dark:bg-gray-800 animate-pulse rounded" />
        <div class="h-4 w-full bg-gray-200 dark:bg-gray-800 animate-pulse rounded" />
        <div class="h-4 w-2/3 bg-gray-200 dark:bg-gray-800 animate-pulse rounded" />
      </div>
    </div>

    <div v-else-if="document" class="space-y-8">
      <div class="space-y-4">
        <div class="flex items-center gap-2">
           <span v-if="document.type" class="px-2 py-0.5 bg-accent text-accent-foreground text-[10px] font-bold uppercase rounded-full shadow-sm">{{ document.type }}</span>
           <span class="text-xs text-gray-400 font-bold uppercase tracking-widest">{{ formatDate(document.publish_date) }}</span>
        </div>
        <h1 class="text-4xl font-black tracking-tight text-gray-900 dark:text-white sm:text-5xl leading-tight">
          {{ document.title }}
        </h1>
        <p v-if="document.description" class="text-lg text-gray-500 font-medium leading-relaxed italic border-l-4 border-accent pl-4">
          {{ document.description }}
        </p>
      </div>

      <div class="aspect-video w-full overflow-hidden rounded-3xl shadow-2xl relative group">
        <CmsImage :src="document.cover_image" :alt="document.title" class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
        <div class="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 backdrop-blur-sm">
            <UButton
              color="white"
              variant="solid"
              size="xl"
              class="rounded-full shadow-2xl scale-90 group-hover:scale-100 transition-transform duration-500"
              :to="document.file ? `/cms/${document.file}` : '#'"
              target="_blank"
            >
              Télécharger le document
              <UIcon name="i-heroicons-arrow-down-tray" class="ml-2 h-5 w-5" />
            </UButton>
        </div>
      </div>

      <div class="bg-gray-50 dark:bg-gray-900 p-8 rounded-3xl border border-gray-100 dark:border-gray-800 space-y-4">
          <div class="flex items-center justify-between">
              <h4 class="text-xs font-black uppercase tracking-[0.2em] text-gray-400">Informations Complémentaires</h4>
              <UButton v-if="document.file" size="sm" color="primary" :to="`/cms/${document.file}`" target="_blank" class="rounded-lg px-6 font-bold uppercase tracking-widest">Voir le document</UButton>
          </div>
          <div class="h-px bg-gray-200 dark:bg-gray-800" />
          <div class="prose prose-sm dark:prose-invert max-w-none" v-html="document.content_html" />
      </div>
    </div>

    <div v-else class="text-center py-20 text-gray-500 font-bold uppercase tracking-widest bg-gray-50 dark:bg-gray-900 rounded-3xl">
      Document introuvable
    </div>
  </div>
</template>

<script setup lang="ts">
import { useDocuments } from '~/composables/useDocuments';

const route = useRoute();
const { document, loading } = useDocuments({ id: route.params.slug as string });

const formatDate = (dateString: string) => {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
};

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
