<template>
  <nav class="fixed bottom-0 left-0 right-0 z-50 lg:hidden bg-background/95 backdrop-blur-xl border-t border-border shadow-2xl safe-area-inset-bottom">
    <div class="flex items-stretch h-16">
      <NuxtLink
        v-for="link in navLinks"
        :key="link.to"
        :to="link.to"
        class="flex flex-1 flex-col items-center justify-center gap-0.5 text-gray-400 dark:text-gray-500 transition-all duration-200 active:scale-95"
        active-class="text-primary"
      >
        <UIcon :name="link.icon" class="h-5 w-5 transition-transform duration-200" />
        <span class="text-[9px] font-bold uppercase tracking-widest leading-none">{{ link.text }}</span>
      </NuxtLink>
    </div>
  </nav>
</template>

<script setup lang="ts">
const navLinks = [
  { text: 'Accueil', to: '/', icon: 'i-heroicons-home' },
  { text: 'Candidats', to: '/candidats', icon: 'i-heroicons-user-group' },
  { text: 'Carte', to: '/carte-electorale', icon: 'i-heroicons-map' },
  { text: 'Guide', to: '/guide-electoral', icon: 'i-heroicons-book-open' },
  { text: 'Actus', to: '/actualites', icon: 'i-heroicons-newspaper' },
];
</script>
