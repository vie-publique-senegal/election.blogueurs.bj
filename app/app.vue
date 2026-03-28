<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<script setup>
const site = useSiteConfig()

useSeoMeta({
  twitterCard: 'summary_large_image',
  // Mettre à jour avec le handle Twitter officiel de la plateforme
  twitterSite: '@ab_benin',
})
useSchemaOrg([
  defineWebSite({ name: 'Guide Électoral Bénin', inLanguage: 'fr' }),
  defineOrganization({
    name: 'Guide Électoral Bénin',
    url: site.url,
    logo: `${site.url}/images/logo-abb.png`,
  }),
])
</script>
