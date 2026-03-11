<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-950 pb-20">
    <div class="hidden md:block max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
      <UBreadcrumb
        :links="[
          { label: 'Accueil', to: '/', icon: 'i-heroicons-home' },
          { label: 'Politique de Confidentialité' },
        ]"
        class="text-xs"
      />
    </div>
    <article class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <ContentRenderer v-if="page" :value="page" class="prose prose-sm prose-gray max-w-none dark:prose-invert" />
    </article>
  </div>
</template>

<script setup lang="ts">
const { data: page } = await useAsyncData('confidentialite', () =>
  queryCollection('content').path('/confidentialite').first()
);

useSeoMeta({
  title: 'Politique de Confidentialité — Élections Bénin 2026',
  description: 'Politique de confidentialité et protection des données personnelles.',
  ogTitle: 'Politique de Confidentialité — Élections Bénin 2026',
});
</script>
