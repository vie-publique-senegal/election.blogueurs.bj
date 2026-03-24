<template>
  <div class="relative overflow-hidden bg-gradient-to-br from-[#1a5c2a] via-[#1e6b31] to-[#145224] py-12 sm:py-16 lg:py-20">
    <!-- Subtle pattern overlay -->
    <div class="absolute inset-0 bg-[linear-gradient(160deg,#008a4c,#124931,#122b23)]" />

    <div class="relative z-10 mx-auto max-w-7xl px-6 lg:px-8">
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-8 items-center">
        <!-- Left: Text Content -->
        <div class="space-y-6 text-center lg:text-left" :class="{ 'hero-fade-in': visible }">
          <!-- Date Badge -->
          <div class="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/10 px-4 py-1.5">
            <UIcon name="i-heroicons-calendar-days" class="h-4 w-4 text-white/80" />
            <span class="text-sm font-bold text-white/90 tracking-wide">12 avril 2026</span>
          </div>

          <h1 class="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tighter leading-[1.05]">
            Élection Présidentielle
            <br />
            <span class="text-yellow-400">Bénin 2026</span>
          </h1>

          <p class="text-base sm:text-lg text-white/80 leading-relaxed max-w-lg mx-auto lg:mx-0">
            Accédez à des informations vérifiées sur les candidats, programmes et procédures électorales.
          </p>

          <div class="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
            <UButton
              size="xl"
              variant="solid"
              :to="candidatesBasePath"
              class="rounded-full px-8 py-3 font-bold shadow-xl bg-yellow-400 hover:bg-yellow-300 text-gray-900 border-0 dark:bg-yellow-400 dark:hover:bg-yellow-300"
            >
              Découvrir les candidats
              <UIcon name="i-heroicons-arrow-right" class="ml-2 h-5 w-5" />
            </UButton>
            <UButton
              size="xl"
              variant="link"
              to="/guide-electoral"
              class="text-white hover:text-yellow-300 font-bold px-4 dark:text-white dark:hover:text-yellow-300"
            >
              Guide électoral
            </UButton>
          </div>
        </div>

        <!-- Right: Candidate Cards -->
        <div v-if="ticket1 && ticket2" class="relative hidden sm:flex items-center justify-center h-[340px] sm:h-[380px] lg:h-[420px]" :class="{ 'hero-cards-in': visible }">
          <!-- Card Left (first ticket) -->
          <div class="hero-card-left absolute w-[190px] sm:w-[230px] rounded-2xl overflow-hidden shadow-2xl border-2 border-white/20 transform -rotate-3 -translate-x-20 sm:-translate-x-28 z-10 transition-all duration-700">
            <div class="relative h-[300px] sm:h-[340px] overflow-hidden">
              <template v-if="ticket1.president?.photo">
                <CmsImage
                  :src="ticket1.president.photo"
                  :alt="`${ticket1.president.first_name} ${ticket1.president.last_name}`"
                  class="h-full w-full object-cover object-top"
                  sizes="300px"
                  loading="eager"
                />
              </template>
              <div v-else class="flex h-full w-full items-center justify-center bg-blue-800">
                <UIcon name="i-heroicons-user" class="h-20 w-20 text-blue-400" />
              </div>
              <!-- Name overlay -->
              <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-4 pb-4 pt-10">
                <p class="text-sm font-black text-white leading-snug tracking-tight" style="text-shadow: 0 2px 8px rgba(0,0,0,0.6)">
                  {{ ticket1.president?.first_name }} {{ ticket1.president?.last_name }}
                </p>
                <p v-if="ticket1.vicePresident" class="mt-0.5 text-xs font-medium" style="color: rgba(255,255,255,0.6); text-shadow: 0 1px 4px rgba(0,0,0,0.5)">
                  &amp; {{ ticket1.vicePresident.first_name }} {{ ticket1.vicePresident.last_name }}
                </p>
              </div>
            </div>
          </div>

          <!-- VS Badge -->
          <div class="absolute z-30 flex h-12 w-12 items-center justify-center rounded-full bg-yellow-400 shadow-xl border-2 border-white/30 font-black text-sm text-gray-900">
            VS
          </div>

          <!-- Card Right (second ticket) -->
          <div class="hero-card-right absolute w-[190px] sm:w-[230px] rounded-2xl overflow-hidden shadow-2xl border-2 border-white/20 transform rotate-3 translate-x-20 sm:translate-x-28 z-20 transition-all duration-700">
            <div class="relative h-[300px] sm:h-[340px] overflow-hidden">
              <template v-if="ticket2.president?.photo">
                <CmsImage
                  :src="ticket2.president.photo"
                  :alt="`${ticket2.president.first_name} ${ticket2.president.last_name}`"
                  class="h-full w-full object-cover object-top"
                  sizes="300px"
                  loading="eager"
                />
              </template>
              <div v-else class="flex h-full w-full items-center justify-center bg-gray-200">
                <UIcon name="i-heroicons-user" class="h-20 w-20 text-gray-400" />
              </div>
              <!-- Name overlay -->
              <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-4 pb-4 pt-10">
                <p class="text-sm font-black text-white leading-snug tracking-tight" style="text-shadow: 0 2px 8px rgba(0,0,0,0.6)">
                  {{ ticket2.president?.first_name }} {{ ticket2.president?.last_name }}
                </p>
                <p v-if="ticket2.vicePresident" class="mt-0.5 text-xs font-medium" style="color: rgba(255,255,255,0.6); text-shadow: 0 1px 4px rgba(0,0,0,0.5)">
                  &amp; {{ ticket2.vicePresident.first_name }} {{ ticket2.vicePresident.last_name }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useElectionCandidates } from '~/composables/useElectionCandidates';

const route = useRoute();
const candidatesStore = useElectionCandidates();
const { presidentialTickets } = candidatesStore;
const { elections } = useElections();

const PRIORITY = ['ongoing', 'campaign', 'published', 'registration', 'scheduled'] as const;

const normalizeSlug = (value: unknown): string | undefined => {
  if (typeof value !== 'string') {
    return undefined;
  }
  const normalized = value.trim();
  if (!normalized || normalized === 'undefined' || normalized === 'null') {
    return undefined;
  }
  return normalized;
};

const slugElection = computed(() => {
  // If we're inside a [slug-election] page, use that param
  const fromRoute = normalizeSlug(route.params.slugElection);
  if (fromRoute) return fromRoute;
  // Otherwise, find the default election by status priority
  const list = elections.value || [];
  const byStatus = PRIORITY.map(s => list.find(e => e.status === s)).find(Boolean);
  return normalizeSlug(byStatus?.slug) || normalizeSlug(list[0]?.slug) || null;
});

const candidatesBasePath = computed(() =>
  slugElection.value ? `/${slugElection.value}/candidats` : '/candidats'
);

if (candidatesStore.refresh) {
  await candidatesStore.refresh();
}

const heroTickets = computed(() => presidentialTickets.value.slice(0, 2));
const ticket1 = computed(() => heroTickets.value[0]);
const ticket2 = computed(() => heroTickets.value[1]);

// Entrance animation trigger
const visible = ref(false);
onMounted(() => {
  requestAnimationFrame(() => {
    visible.value = true;
  });
});
</script>

<style scoped>
/* Text fade-in from left */
.hero-fade-in {
  animation: fadeSlideUp 0.8s ease-out both;
}

@keyframes fadeSlideUp {
  from {
    opacity: 0;
    transform: translateY(24px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Cards entrance animation */
.hero-cards-in .hero-card-left {
  animation: cardSlideLeft 0.9s cubic-bezier(0.16, 1, 0.3, 1) 0.3s both;
}
.hero-cards-in .hero-card-right {
  animation: cardSlideRight 0.9s cubic-bezier(0.16, 1, 0.3, 1) 0.5s both;
}

@keyframes cardSlideLeft {
  from {
    opacity: 0;
    transform: translateX(-60px) rotate(-8deg) scale(0.9);
  }
  to {
    opacity: 1;
    transform: translateX(-5rem) rotate(-3deg) scale(1);
  }
}

@keyframes cardSlideRight {
  from {
    opacity: 0;
    transform: translateX(60px) rotate(8deg) scale(0.9);
  }
  to {
    opacity: 1;
    transform: translateX(5rem) rotate(3deg) scale(1);
  }
}

@media (min-width: 640px) {
  @keyframes cardSlideLeft {
    from {
      opacity: 0;
      transform: translateX(-80px) rotate(-8deg) scale(0.9);
    }
    to {
      opacity: 1;
      transform: translateX(-7rem) rotate(-3deg) scale(1);
    }
  }
  @keyframes cardSlideRight {
    from {
      opacity: 0;
      transform: translateX(80px) rotate(8deg) scale(0.9);
    }
    to {
      opacity: 1;
      transform: translateX(7rem) rotate(3deg) scale(1);
    }
  }
}
</style>
