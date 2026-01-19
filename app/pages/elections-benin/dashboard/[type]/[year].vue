<template>
  <ElectionsDashboardElectoralDashboardView
    :type="type"
    :year="year"
  />
</template>

<script setup lang="ts">
// Récupération des paramètres de route
const route = useRoute();
const type = computed(() => route.params.type as string);
const year = computed(() => Number(route.params.year));

// Configuration SEO dynamique
const electionTypeLabel = computed(() => {
  if (type.value === 'legislative') return 'Législatives';
  if (type.value === 'presidential') return 'Présidentielle';
  if (type.value === 'locale') return 'Communales';
  return type.value;
});

useSeoMeta({
  title: `${electionTypeLabel.value} ${year.value} - Bénin`,
  description: `Consultez les informations sur les élections ${electionTypeLabel.value.toLowerCase()} de ${year.value} au Bénin`,
});
</script>
