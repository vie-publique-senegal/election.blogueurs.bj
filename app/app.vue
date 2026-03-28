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
  defineOrganization({
    name: 'Guide Électoral Bénin',
    url: 'https://election.blogueurs.bj',
    logo: 'https://election.blogueurs.bj/images/logo-abb.png',
  }),
])
</script>
