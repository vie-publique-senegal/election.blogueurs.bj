<template>
  <ClientOnly>
    <button
      type="button"
      :aria-label="`Passer en mode ${isDark ? 'clair' : 'sombre'}`"
      class="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
      @click="toggleTheme"
    >
      <UIcon
        :name="isDark ? 'i-heroicons-sun' : 'i-heroicons-moon'"
        class="h-5 w-5 text-gray-700 dark:text-gray-300"
      />
    </button>

    <template #fallback>
      <div class="h-8 w-8 rounded-lg bg-gray-100 dark:bg-gray-800/10 animate-pulse" />
    </template>
  </ClientOnly>
</template>

<script setup lang="ts">
const colorMode = useColorMode();

const isDark = computed(() => colorMode.value === 'dark');

const toggleTheme = () => {
  colorMode.preference = isDark.value ? 'light' : 'dark';
};
</script>
