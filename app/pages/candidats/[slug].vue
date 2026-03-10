<template>
  <div class="pb-24 px-4 sm:px-6 lg:px-8 mx-auto max-w-5xl space-y-8">
    <!-- Breadcrumb -->
    <UBreadcrumb
      :links="[
        { label: 'Accueil', to: '/', icon: 'i-heroicons-home' },
        { label: 'Candidats', to: '/candidats' },
        { label: ticket?.list?.coalition?.name || ticket?.list?.name || 'Ticket' },
      ]"
      class="pt-6 text-xs"
    />

    <!-- Loading -->
    <div v-if="loading" class="space-y-6">
      <div class="h-12 w-1/2 bg-gray-200 dark:bg-gray-800 animate-pulse rounded-xl" />
      <div class="h-64 w-full bg-gray-200 dark:bg-gray-800 animate-pulse rounded-3xl" />
    </div>

    <!-- Not found -->
    <div v-else-if="!ticket" class="text-center py-20 text-gray-500 font-bold uppercase tracking-widest bg-gray-50 dark:bg-gray-900 rounded-3xl">
      Ticket introuvable
    </div>

    <!-- Content -->
    <template v-else>
      <!-- Header du ticket -->
      <div class="space-y-4">
        <div class="flex items-center gap-3">
          <CmsImage
            v-if="ticket.list?.coalition?.logo"
            :src="ticket.list.coalition.logo"
            class="h-10 w-10 rounded-full object-contain border-2 border-gray-200 dark:border-gray-700 bg-white p-1"
            sizes="80px"
          />
          <div
            v-else
            class="h-10 w-10 rounded-full flex items-center justify-center text-white font-black text-sm"
            :style="{ backgroundColor: ticket.list?.coalition?.color || 'hsl(var(--primary))' }"
          >
            {{ (ticket.list?.coalition?.acronym || ticket.list?.name || '?').slice(0, 2).toUpperCase() }}
          </div>
          <div>
            <h1 class="text-2xl sm:text-3xl font-black tracking-tight text-gray-900 dark:text-white uppercase leading-tight">
              {{ ticket.list?.coalition?.name || ticket.list?.name }}
            </h1>
            <p v-if="ticket.list?.coalition?.acronym" class="text-xs font-bold text-primary uppercase tracking-widest mt-0.5">
              {{ ticket.list?.coalition?.acronym }}
            </p>
          </div>
        </div>
        <div class="h-1 w-16 rounded-full" :style="{ backgroundColor: ticket.list?.coalition?.color || 'hsl(var(--primary))' }" />
      </div>

      <!-- Tabs Président / VP — syntaxe Nuxt UI v2 avec slots nommés -->
      <UTabs :items="tabItems" class="w-full">
        <template #president>
          <div class="mt-6">
            <CandidateProfile
              :candidate="ticket.president"
              role="Candidat à la Présidence de la République"
            />
          </div>
        </template>

        <template #vp>
          <div class="mt-6">
            <CandidateProfile
              :candidate="ticket.vicePresident"
              :role="ticket.vicePresident?.gender === 'female' ? 'Candidate à la Vice-Présidence' : 'Candidat à la Vice-Présidence'"
            />
          </div>
        </template>
      </UTabs>
    </template>
  </div>
</template>

<script setup lang="ts">
import { useElectionCandidates } from '~/composables/useElectionCandidates';

const route = useRoute();
const { presidentialTickets, loading } = useElectionCandidates();

const ticket = computed(() =>
  presidentialTickets.value.find(
    t => t.list.slug === route.params.slug || String(t.list.id) === route.params.slug
  )
);

const tabItems = computed(() => {
  const items: { key: string; label: string; slot: string }[] = [];
  if (ticket.value?.president) {
    items.push({ key: 'president', label: 'Président', slot: 'president' });
  }
  if (ticket.value?.vicePresident) {
    const vpLabel = ticket.value.vicePresident.gender === 'female' ? 'Vice-Présidente' : 'Vice-Président';
    items.push({ key: 'vp', label: vpLabel, slot: 'vp' });
  }
  return items;
});

// SEO dynamique
watchEffect(() => {
  if (!ticket.value) return;
  const name = ticket.value.list?.coalition?.name || ticket.value.list?.name || 'Ticket présidentiel';
  const presName = ticket.value.president
    ? `${ticket.value.president.first_name} ${ticket.value.president.last_name}`
    : '';
  useSeoMeta({
    title: `${name} — Ticket présidentiel | Élections Bénin 2026`,
    description: `Programme et profil du ticket ${name}${presName ? ` conduit par ${presName}` : ''} pour l'élection présidentielle 2026 au Bénin.`,
    ogTitle: `Ticket ${name} — Présidentielle Bénin 2026`,
    ogDescription: `Découvrez le programme et le profil des candidats du ticket ${name}.`,
  });
});
</script>
