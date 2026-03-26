<script setup lang="ts">
import type { NuxtError } from '#app';

defineProps({
  error: Object as () => NuxtError,
});

const handleError = () => clearError({ redirect: '/' });
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-background px-4">
    <div class="max-w-md w-full text-center space-y-6">
      <!-- 404 -->
      <template v-if="error?.statusCode === 404">
        <div class="text-6xl font-extrabold text-primary">404</div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
          Page non trouvée
        </h1>
        <p class="text-gray-500 dark:text-gray-400">
          Le contenu auquel vous tentez d'accéder n'existe pas ou n'est plus disponible.
        </p>
      </template>

      <!-- 500 / other -->
      <template v-else>
        <div class="text-6xl font-extrabold text-red-500">Oups</div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
          Erreur temporaire
        </h1>
        <p class="text-gray-500 dark:text-gray-400">
          Une erreur inattendue s'est produite. Notre équipe en a été informée et travaille à la résoudre.
        </p>
      </template>

      <UButton color="primary" size="lg" @click="handleError">
        Retour à l'accueil
      </UButton>
    </div>
  </div>
</template>
