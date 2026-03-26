<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-background px-4">
    <div class="max-w-md w-full text-center space-y-6">
      <UIcon name="i-heroicons-wrench-screwdriver" class="mx-auto h-16 w-16 text-primary" />
      <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
        Maintenance en cours
      </h1>
      <p class="text-gray-500 dark:text-gray-400">
        Le site est temporairement indisponible pour maintenance. Nous serons de retour très bientôt.
      </p>
      <p class="text-sm text-gray-400 dark:text-gray-500">
        Merci de votre patience.
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: false,
});

useSeoMeta({
  title: 'Maintenance — Élections Bénin 2026',
  description: 'Le site est temporairement en maintenance.',
});
</script>
