<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<script setup>
const site = useSiteConfig();

useSeoMeta({
  twitterCard: "summary_large_image",
  // Mettre à jour avec le handle Twitter officiel de la plateforme
  twitterSite: "@ab_benin",
});
useSchemaOrg([
  defineWebSite({ name: "Portail Citoyen des Élections — Bénin", inLanguage: "fr" }),
  // Étend le nœud #identity auto-généré par @nuxtjs/seo.
  // Même @id => fusion dans le graph JSON-LD (spec JSON-LD §8.2).
  {
    "@id": "#identity",
    "@type": "Organization",
    name: "Portail Citoyen des Élections — Bénin",
    url: site.url,
    logo: `${site.url}/images/logo-abb.png`,
    description:
      "Portail citoyen sur les élections au Bénin : candidats, programme, actualités, documents officiels et carte électorale.",
    email: "blogueursdubenin@gmail.com",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Cotonou",
      addressCountry: "BJ",
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: "blogueursdubenin@gmail.com",
      availableLanguage: ["French"],
    },
    sameAs: ["https://twitter.com/ab_benin", "https://x.com/ab_benin"],
  },
]);
</script>
