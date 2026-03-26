<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<script setup>
useSeoMeta({ twitterCard: 'summary_large_image' })
defineOgImageComponent('ElectionBenin', { title: 'Guide Électoral Bénin', label: 'Bénin 2026' })
useSchemaOrg([
  defineWebSite({ name: 'Guide Électoral Bénin', inLanguage: 'fr' }),
])
</script>
