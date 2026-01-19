<template>
  <UApp>
    <div class="min-h-screen bg-gray-50 dark:bg-gray-900">
      <!-- Header -->
      <header class="sticky top-0 z-50 border-b bg-white dark:bg-gray-950 dark:border-gray-800">
        <div class="container mx-auto px-4">
          <div class="flex h-16 items-center justify-between">
            <!-- Logo -->
            <NuxtLink to="/elections-benin" class="flex items-center gap-3 font-bold text-xl text-gray-900 dark:text-white hover:text-primary-600 transition-colors">
              <UIcon name="i-heroicons-building-library" class="h-8 w-8 text-primary-600" />
              <span class="hidden sm:inline">Élections Bénin</span>
            </NuxtLink>

            <!-- Navigation principale -->
            <nav class="hidden md:flex items-center gap-6">
              <NuxtLink
                to="/elections-benin"
                class="text-sm font-medium text-gray-600 hover:text-primary-600 dark:text-gray-400 dark:hover:text-primary-400 transition-colors"
              >
                Accueil
              </NuxtLink>
              <NuxtLink
                to="/elections-senegal"
                class="text-sm font-medium text-gray-600 hover:text-primary-600 dark:text-gray-400 dark:hover:text-primary-400 transition-colors"
              >
                Élections Sénégal
              </NuxtLink>
              <NuxtLink
                to="/elections-senegal/guide-electoral"
                class="text-sm font-medium text-gray-600 hover:text-primary-600 dark:text-gray-400 dark:hover:text-primary-400 transition-colors"
              >
                Guide Électoral
              </NuxtLink>
            </nav>

            <!-- Actions -->
            <div class="flex items-center gap-2">
              <!-- Color mode toggle -->
              <UButton
                :icon="isDark ? 'i-heroicons-moon-20-solid' : 'i-heroicons-sun-20-solid'"
                color="gray"
                variant="ghost"
                aria-label="Theme"
                @click="toggleColorMode"
              />

              <!-- Menu mobile -->
              <UButton
                icon="i-heroicons-bars-3"
                color="gray"
                variant="ghost"
                aria-label="Menu"
                class="md:hidden"
                @click="isMobileMenuOpen = !isMobileMenuOpen"
              />
            </div>
          </div>

          <!-- Menu mobile -->
          <div v-if="isMobileMenuOpen" class="md:hidden border-t dark:border-gray-800 py-4">
            <nav class="flex flex-col gap-3">
              <NuxtLink
                to="/elections-benin"
                class="text-sm font-medium text-gray-600 hover:text-primary-600 dark:text-gray-400 dark:hover:text-primary-400 transition-colors px-2 py-1"
                @click="isMobileMenuOpen = false"
              >
                Accueil
              </NuxtLink>
              <NuxtLink
                to="/elections-senegal"
                class="text-sm font-medium text-gray-600 hover:text-primary-600 dark:text-gray-400 dark:hover:text-primary-400 transition-colors px-2 py-1"
                @click="isMobileMenuOpen = false"
              >
                Élections Sénégal
              </NuxtLink>
              <NuxtLink
                to="/elections-senegal/guide-electoral"
                class="text-sm font-medium text-gray-600 hover:text-primary-600 dark:text-gray-400 dark:hover:text-primary-400 transition-colors px-2 py-1"
                @click="isMobileMenuOpen = false"
              >
                Guide Électoral
              </NuxtLink>
            </nav>
          </div>
        </div>
      </header>

      <!-- Main content -->
      <main>
        <slot />
      </main>

      <!-- Footer -->
      <footer class="border-t bg-white dark:bg-gray-950 dark:border-gray-800 mt-20">
        <div class="container mx-auto px-4 py-8">
          <div class="text-center">
            <p class="text-sm text-gray-600 dark:text-gray-400">
              © {{ new Date().getFullYear() }} Élections Bénin - Plateforme d'Information Électorale
            </p>
            <p class="text-xs text-gray-500 dark:text-gray-500 mt-2">
              Informations issues de sources officielles
            </p>
          </div>
        </div>
      </footer>
    </div>
  </UApp>
</template>

<script setup lang="ts">
const colorMode = useColorMode()
const isMobileMenuOpen = ref(false)

const isDark = computed({
  get() {
    return colorMode.value === 'dark'
  },
  set() {
    colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'
  }
})

function toggleColorMode() {
  isDark.value = !isDark.value
}

// Fermer le menu mobile lors du changement de route
const route = useRoute()
watch(() => route.path, () => {
  isMobileMenuOpen.value = false
})
</script>
