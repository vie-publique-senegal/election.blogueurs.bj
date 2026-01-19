<template>
  <div class="min-h-screen bg-gray-50">
    <div class="container mx-auto px-4 py-12">
      <h1 class="text-4xl font-bold text-center mb-8">
        Élections au Bénin
      </h1>

      <div class="max-w-3xl mx-auto">
        <p class="text-lg text-gray-700 mb-8 text-center">
          Bienvenue sur la plateforme d'information électorale du Bénin.
        </p>

        <div class="grid gap-6">
          <NuxtLink
            to="/elections-benin/dashboard/legislative/2024"
            class="block p-6 bg-white rounded-lg shadow-lg hover:shadow-xl transition-shadow"
          >
            <h2 class="text-2xl font-bold mb-2">Législatives 2024</h2>
            <p class="text-gray-600">
              Consultez les résultats et informations des élections législatives
            </p>
          </NuxtLink>

          <NuxtLink
            to="/elections-benin/dashboard/presidential/2026"
            class="block p-6 bg-white rounded-lg shadow-lg hover:shadow-xl transition-shadow"
          >
            <h2 class="text-2xl font-bold mb-2">Présidentielle 2026</h2>
            <p class="text-gray-600">
              Préparez-vous pour la prochaine élection présidentielle
            </p>
          </NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// Configuration SEO
const config = useAppConfig();
useSeoMeta({
  title: config.vpsnElections?.seo?.title || 'Élections Bénin',
  description: config.vpsnElections?.seo?.description || 'Plateforme d\'information électorale du Bénin',
});
</script>
