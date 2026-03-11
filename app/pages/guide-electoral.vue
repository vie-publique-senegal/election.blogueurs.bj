<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-950 pb-20">
    <div class="hidden md:block max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
      <UBreadcrumb
        :links="[
          { label: 'Accueil', to: '/', icon: 'i-heroicons-home' },
          { label: 'Guide Électoral' },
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
const { data: page } = await useAsyncData('guide-electoral', () =>
  queryCollection('content').path('/guide-electoral').first()
);

useSeoMeta({
  title: 'Guide Électoral — Élections Bénin 2026',
  description: 'Tout savoir sur le processus électoral au Bénin : inscription, vote, système de scrutin et institutions.',
  ogTitle: 'Guide Électoral — Élections Bénin 2026',
});
</script>
