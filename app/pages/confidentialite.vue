<template>
  <div class="min-h-screen bg-gray-50 dark:bg-background pb-20">
    <div class="hidden md:block max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
      <UBreadcrumb
        :links="[
          { label: 'Accueil', to: '/', icon: 'i-heroicons-home' },
          { label: page?.title || 'Politique de Confidentialité' },
        ]"
        class="text-xs"
      />
    </div>

    <article class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div v-if="pending" class="space-y-4">
        <div class="h-8 w-2/3 bg-gray-200 dark:bg-gray-800/10 animate-pulse rounded-xl" />
        <div class="space-y-2">
          <div v-for="n in 6" :key="n" class="h-4 bg-gray-200 dark:bg-gray-800/10 animate-pulse rounded" :class="n === 6 ? 'w-1/2' : 'w-full'" />
        </div>
      </div>

      <div v-else-if="!page" class="text-center py-20 text-gray-500 font-bold uppercase tracking-widest">
        Page introuvable
      </div>

      <template v-else>
        <h1 class="text-2xl sm:text-3xl font-black tracking-tight text-gray-900 dark:text-white">
          {{ page.title }}
        </h1>
        <div
          v-if="page.content"
          class="prose prose-sm prose-gray max-w-none dark:prose-invert"
          v-html="page.content"
        />
      </template>
    </article>
  </div>
</template>

<script setup lang="ts">
const { data, pending } = await useAsyncData('page-confidentialite', () =>
  $fetch('/api/pages/confidentialite')
);

const page = computed(() => (data.value as any)?.data);

useSeoMeta({
  title: computed(() => page.value?.seo_title || `${page.value?.title || 'Politique de Confidentialité'} — Élections Bénin 2026`),
  description: computed(() => page.value?.seo_description || 'Politique de confidentialité et protection des données personnelles.'),
  ogTitle: computed(() => page.value?.seo_title || page.value?.title || 'Politique de Confidentialité'),
  ogDescription: computed(() => page.value?.seo_description || ''),
});
</script>
