<template>
  <ClientOnly>
    <button
      :aria-label="`Passer en mode ${isDark ? 'clair' : 'sombre'}`"
      class="group relative inline-flex h-6 w-12 items-center rounded-full bg-gray-200 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 dark:bg-gray-700 shadow-inner"
      @click="toggleTheme"
    >
      <!-- Track background -->
      <span
        class="absolute inset-0 rounded-full transition-all duration-500 overflow-hidden"
      >
        <span 
          class="absolute inset-0 bg-gradient-to-r from-amber-300 to-orange-500 transition-opacity duration-500"
          :class="isDark ? 'opacity-0' : 'opacity-100'"
        />
        <span 
          class="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-900 transition-opacity duration-500"
          :class="isDark ? 'opacity-100' : 'opacity-0'"
        />
      </span>

      <!-- Thumb -->
      <span
        class="absolute inline-flex h-5 w-5 transform items-center justify-center rounded-full bg-white shadow-xl transition-all duration-500 z-10"
        :class="isDark ? 'translate-x-6 rotate-[360deg]' : 'translate-x-1 rotate-0'"
      >
        <UIcon
          :name="isDark ? 'i-heroicons-moon-20-solid' : 'i-heroicons-sun-20-solid'"
          class="h-3.5 w-3.5 transition-colors duration-500"
          :class="isDark ? 'text-indigo-600' : 'text-amber-500'"
        />
      </span>
      
      <!-- Subtle background icons -->
      <UIcon name="i-heroicons-sun" class="absolute left-1.5 h-3 w-3 text-white/50 z-0" v-if="isDark" />
      <UIcon name="i-heroicons-moon" class="absolute right-1.5 h-3 w-3 text-white/50 z-0" v-if="!isDark" />
    </button>

    <template #fallback>
      <div class="h-6 w-12 rounded-full bg-gray-100 dark:bg-gray-800 animate-pulse" />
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
