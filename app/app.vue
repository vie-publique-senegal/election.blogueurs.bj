<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<script setup>
useSeoMeta({
  twitterCard: 'summary_large_image',
  // Mettre à jour avec le handle Twitter officiel de la plateforme
  twitterSite: '@ab_benin',
})
useSchemaOrg([
  defineWebSite({ name: 'Guide Électoral Bénin', inLanguage: 'fr' }),
])
</script>
