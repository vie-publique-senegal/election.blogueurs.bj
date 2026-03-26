<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<script setup>
useSeoMeta({ twitterCard: 'summary_large_image' })
useSchemaOrg([
  defineWebSite({ name: 'Guide Électoral Bénin', inLanguage: 'fr' }),
])
</script>
