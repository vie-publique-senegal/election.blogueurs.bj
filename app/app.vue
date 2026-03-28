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
  // Étend le nœud #identity auto-généré par @nuxtjs/seo pour y ajouter le logo.
  // Même @id => fusion dans le graph JSON-LD (spec JSON-LD §8.2).
  {
    '@id': '#identity',
    '@type': 'Organization',
    name: 'Guide Électoral Bénin',
    url: site.url,
    logo: `${site.url}/images/logo-abb.png`,
  },
])
</script>
