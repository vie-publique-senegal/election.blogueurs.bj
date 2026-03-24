<template>
  <div class="flex items-center justify-center min-h-screen">
    <UIcon name="i-heroicons-arrow-path" class="w-8 h-8 text-primary animate-spin" />
  </div>
</template>

<script setup lang="ts">
const { elections } = useElections();

const PRIORITY = ['ongoing', 'campaign', 'published', 'registration', 'scheduled'] as const;

const defaultElection = computed(() => {
  const list = elections.value || [];
  return PRIORITY.map(s => list.find(e => e.status === s)).find(Boolean) || list[0];
});

watchEffect(() => {
  if (defaultElection.value?.slug) {
    navigateTo(`/${defaultElection.value.slug}/carte-electorale`, { replace: true });
  }
});
</script>
