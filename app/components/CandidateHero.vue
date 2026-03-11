<template>
  <div class="relative overflow-hidden bg-primary py-24 sm:py-32 hero-gradient">
    <!-- Background Candidates - plus visibles en light et dark -->
    <div class="absolute inset-0 z-0 flex justify-center">
      <div v-for="candidate in topCandidates" :key="candidate.id" class="relative h-full w-full max-w-lg overflow-hidden">
        <!-- Overlay gradients pour lisibilité en light ET dark -->
        <div class="absolute inset-0 z-10 bg-gradient-to-t from-primary/80 via-primary/30 to-primary/20" />
        <div class="absolute inset-0 z-10 bg-gradient-to-r from-primary/40 via-transparent to-primary/40" />
        <CmsImage
          :src="candidate?.photo"
          class="h-full w-full object-cover object-top opacity-60 dark:opacity-50 transition-opacity duration-700"
          sizes="600px"
          loading="eager"
        />
      </div>
    </div>

    <!-- Content Overlay -->
    <div class="relative z-10 mx-auto max-w-7xl px-6 lg:px-8">
      <div class="mx-auto max-w-2xl text-center">
        <h1 class="text-4xl font-bold tracking-tight text-white sm:text-6xl text-balance drop-shadow-lg">
          Tout savoir sur les élections au Bénin
        </h1>
        <p class="mt-6 text-lg leading-8 text-white/90 drop-shadow">
          Suivez l'actualité électorale, consultez les documents officiels et découvrez les candidats qui façonneront l'avenir du pays.
        </p>
        <div class="mt-10 flex items-center justify-center gap-x-6">
          <UButton
            size="xl"
            color="white"
            variant="solid"
            to="/candidats"
            class="rounded-full px-8 py-3 font-bold text-primary hover:text-primary shadow-xl"
          >
            Voir les candidats
          </UButton>
          <!-- Bouton Actualités : toujours lisible en light comme dark -->
          <UButton
            size="xl"
            variant="outline"
            color="white"
            to="/actualites"
            class="hidden text-white border-white hover:bg-white hover:text-primary sm:flex sm:items-center transition-all duration-200 rounded-full px-8"
          >
            Dernières actualités
            <UIcon name="i-heroicons-arrow-right" class="ml-2 h-5 w-5" />
          </UButton>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useElectionCandidates } from '~/composables/useElectionCandidates';

const candidatesStore = useElectionCandidates();
const { presidentialTickets } = candidatesStore;

// Await data for SSR
if (candidatesStore.refresh) {
  await candidatesStore.refresh();
}

// Photos des présidents en fond
const topCandidates = computed(() =>
  presidentialTickets.value
    .filter(t => t.president?.photo)
    .map(t => t.president)
    .slice(0, 4)
);
</script>
