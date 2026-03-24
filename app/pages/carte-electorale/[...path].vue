<template>
  <div class="flex items-center justify-center min-h-screen">
    <UIcon name="i-heroicons-arrow-path" class="w-8 h-8 text-primary animate-spin" />
  </div>
</template>

<script setup lang="ts">
const route = useRoute();
const { elections } = useElections();

const PRIORITY = ['ongoing', 'campaign', 'published', 'registration', 'scheduled'] as const;

const defaultElectionSlug = computed(() => {
  const list = elections.value || [];
  const preferred = PRIORITY.map(s => list.find(e => e.status === s)).find(Boolean);
  return preferred?.slug || list[0]?.slug || null;
});

watchEffect(() => {
  if (!defaultElectionSlug.value) {
    return;
  }

  const pathParam = route.params.path;
  const suffix = Array.isArray(pathParam) ? pathParam.join('/') : String(pathParam || '');
  const target = suffix
    ? `/${defaultElectionSlug.value}/carte-electorale/${suffix}`
    : `/${defaultElectionSlug.value}/carte-electorale`;

  navigateTo(target, { replace: true });
});
</script>
