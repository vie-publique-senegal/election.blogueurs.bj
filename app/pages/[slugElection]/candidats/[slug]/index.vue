<template>
  <div class="pb-24">
    <!-- Breadcrumb (hidden on mobile) -->
    <div class="hidden md:block max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
      <UBreadcrumb
        :links="[
          { label: 'Accueil', to: '/', icon: 'i-heroicons-home' },
          { label: 'Candidats', to: candidatesBasePath },
          { label: ticket?.list?.coalition?.name || ticket?.list?.name || 'Ticket' },
        ]"
        class="text-xs"
      />
    </div>

    <div class="px-4 sm:px-6 lg:px-8 mx-auto max-w-5xl space-y-6 mt-4 sm:mt-8">
      <!-- Loading -->
      <div v-if="loading" class="space-y-6">
        <div class="h-12 w-1/2 bg-gray-200 dark:bg-gray-800/10 animate-pulse rounded-xl" />
        <div class="h-64 w-full bg-gray-200 dark:bg-gray-800/10 animate-pulse rounded-3xl" />
      </div>

      <!-- Not found -->
      <div v-else-if="!ticket" class="text-center py-20 text-gray-500 font-bold uppercase tracking-widest bg-gray-50 dark:bg-background rounded-3xl">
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

        <!-- Sticky Tabs -->
        <div
          class="sticky top-[80px] z-40 border-b border-gray-200 dark:border-gray-700 bg-white/95 dark:bg-background/95 backdrop-blur-sm transition-shadow duration-200"
          :class="isTabsSticky ? 'shadow-sm' : ''"
        >
          <div class="flex">
            <button
              v-for="tab in tabItems"
              :key="tab.key"
              type="button"
              :class="[
                'flex-1 py-3 text-xs font-bold uppercase tracking-widest text-center transition-all border-b-2',
                activeTab === tab.key
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
              ]"
              @click="scrollToTab(tab.key)"
            >
              {{ tab.label }}
            </button>
          </div>
        </div>

        <!-- President Section -->
        <div v-if="ticket.president" ref="presidentRef" class="pt-6">
          <CandidateProfile
            :candidate="ticket.president"
            :role="ticket.president.gender === 'F' ? `Candidate à la Présidence de la République${electionData?.data?.year ? ' de ' + electionData.data.year : ''}` : `Candidat à la Présidence de la République${electionData?.data?.year ? ' de ' + electionData.data.year : ''}`"
            :candidate-path="presidentPath"
          />
        </div>

        <!-- Programme Section -->
        <div v-if="programme" ref="programmeRef" class="pt-6">
          <div class="rounded-3xl bg-gray-50 dark:bg-background border border-gray-100 dark:border-gray-700 p-6 sm:p-8 space-y-5">
            <div class="space-y-1">
              <p class="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Programme électoral</p>
              <h2 class="text-2xl sm:text-3xl font-black tracking-tight text-gray-900 dark:text-white">
                {{ programme.title }}
              </h2>
            </div>
            <div class="h-0.5 w-12 rounded-full" :style="{ backgroundColor: ticket.list?.coalition?.color || 'hsl(var(--primary))' }" />

            <p v-if="programme.description" class="text-sm text-gray-600 dark:text-gray-300 leading-relaxed italic border-l-4 border-primary/30 pl-4">
              {{ programme.description }}
            </p>

            <div v-if="programmeExcerpt" class="relative">
              <p class="text-sm text-gray-600 dark:text-gray-400 leading-relaxed whitespace-pre-line line-clamp-5">
                {{ programmeExcerpt }}
              </p>
              <div class="absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-gray-50 dark:from-gray-900 to-transparent pointer-events-none" />
            </div>

            <NuxtLink
              v-if="programme.slug"
              :to="`/documents/${programme.slug}`"
              class="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-black uppercase tracking-[0.15em] text-white hover:bg-primary/90 active:scale-[0.98] transition-all"
            >
              Lire le programme complet
              <UIcon name="i-heroicons-arrow-long-right" class="h-4 w-4" />
            </NuxtLink>
          </div>
        </div>

        <!-- VP Section -->
        <div v-if="ticket.vicePresident" ref="vpRef" class="pt-6">
          <CandidateProfile
            :candidate="ticket.vicePresident"
            :role="ticket.vicePresident?.gender === 'F' ? `Candidate à la Vice-Présidence${electionData?.data?.year ? ' de ' + electionData.data.year : ''}` : `Candidat à la Vice-Présidence${electionData?.data?.year ? ' de ' + electionData.data.year : ''}`"
            :candidate-path="vpPath"
          />
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useElectionCandidates } from '~/composables/useElectionCandidates';

const route = useRoute();
const normalizeSlug = (value: unknown): string | undefined => {
  if (typeof value !== 'string') return undefined;
  const normalized = value.trim();
  if (!normalized || normalized === 'undefined' || normalized === 'null') return undefined;
  return normalized;
};

const candidatesBasePath = computed(() => {
  const slugElection = normalizeSlug(route.params.slugElection);
  return slugElection ? `/${slugElection}/candidats` : '/candidats';
});

const slugElectionParam = normalizeSlug(route.params.slugElection as string);
const { data: electionData } = await useAsyncData(
  `election-ticket-${slugElectionParam}`,
  () => slugElectionParam
    ? $fetch<{ data: any }>(`/api/elections/${slugElectionParam}`)
    : Promise.resolve(null)
);
const electionIdFromSlug = computed(() =>
  electionData.value?.data?.id ? String(electionData.value.data.id) : ''
);

const { presidentialTickets, loading } = useElectionCandidates({ electionId: electionIdFromSlug });

const ticket = computed(() =>
  presidentialTickets.value.find(
    t => t.list.slug === route.params.slug || String(t.list.id) === route.params.slug
  )
);

const programme = computed(() => ticket.value?.list?.programme?.id ? ticket.value.list.programme : null);

const programmeExcerpt = computed(() => {
  const md = programme.value?.content_markdown;
  if (!md) return '';
  return md
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*{1,3}([^*]+)\*{1,3}/g, '$1')
    .replace(/_{1,2}([^_]+)_{1,2}/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/`{1,3}[^`]*`{1,3}/g, '')
    .replace(/^\s*[-*+>]\s+/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, 500);
});

const presidentPath = computed(() => {
  const slugElection = normalizeSlug(route.params.slugElection as string);
  const ticketSlug = ticket.value?.list?.slug;
  const presIdentifier = ticket.value?.president?.slug || ticket.value?.president?.id;
  if (!slugElection || !ticketSlug || !presIdentifier) return undefined;
  return `/${slugElection}/candidats/${ticketSlug}/${presIdentifier}`;
});

const vpPath = computed(() => {
  const slugElection = normalizeSlug(route.params.slugElection as string);
  const ticketSlug = ticket.value?.list?.slug;
  const vpIdentifier = ticket.value?.vicePresident?.slug || ticket.value?.vicePresident?.id;
  if (!slugElection || !ticketSlug || !vpIdentifier) return undefined;
  return `/${slugElection}/candidats/${ticketSlug}/${vpIdentifier}`;
});

const tabItems = computed(() => {
  const items: { key: string; label: string }[] = [];
  if (ticket.value?.president) items.push({ key: 'president', label: 'Président' });
  if (programme.value) items.push({ key: 'programme', label: 'Programme' });
  if (ticket.value?.vicePresident) {
    const vpLabel = ticket.value.vicePresident.gender === 'F' ? 'Vice-Présidente' : 'Vice-Président';
    items.push({ key: 'vp', label: vpLabel });
  }
  return items;
});

// Sticky tabs
const presidentRef = ref<HTMLElement | null>(null);
const programmeRef = ref<HTMLElement | null>(null);
const vpRef = ref<HTMLElement | null>(null);
const activeTab = ref('president');
const isTabsSticky = ref(false);
const isUserScrolling = ref(true);

const updateScroll = () => {
  isTabsSticky.value = window.scrollY > 120;

  if (!isUserScrolling.value) return;
  const offset = 80 + 44 + 20;
  if (vpRef.value && vpRef.value.getBoundingClientRect().top <= offset + 100) {
    activeTab.value = 'vp'; return;
  }
  if (programmeRef.value && programmeRef.value.getBoundingClientRect().top <= offset + 100) {
    activeTab.value = 'programme'; return;
  }
  activeTab.value = 'president';
};

const scrollToTab = (key: string) => {
  isUserScrolling.value = false;
  activeTab.value = key;
  const targets: Record<string, HTMLElement | null> = {
    president: presidentRef.value,
    programme: programmeRef.value,
    vp: vpRef.value,
  };
  const target = targets[key];
  if (!target) return;
  const top = target.getBoundingClientRect().top + window.scrollY - (80 + 44 + 10);
  window.scrollTo({ top, behavior: 'smooth' });
  setTimeout(() => { isUserScrolling.value = true; }, 800);
};

onMounted(() => {
  window.addEventListener('scroll', updateScroll, { passive: true });
});

onUnmounted(() => {
  window.removeEventListener('scroll', updateScroll);
});

useSeoMeta({
  title: () => {
    const name = ticket.value?.list?.coalition?.name || ticket.value?.list?.name || 'Ticket présidentiel';
    return ticket.value ? `${name} — Ticket présidentiel | Élections Bénin 2026` : 'Élections Bénin 2026';
  },
  description: () => {
    const name = ticket.value?.list?.coalition?.name || ticket.value?.list?.name || 'Ticket présidentiel';
    const presName = ticket.value?.president
      ? `${ticket.value.president.first_name} ${ticket.value.president.last_name}`
      : '';
    return `Programme et profil du ticket ${name}${presName ? ` conduit par ${presName}` : ''} pour l'élection présidentielle 2026 au Bénin.`;
  },
  ogTitle: () => {
    const name = ticket.value?.list?.coalition?.name || ticket.value?.list?.name || 'Ticket présidentiel';
    return ticket.value ? `Ticket ${name} — Présidentielle Bénin 2026` : '';
  },
  ogDescription: () => {
    const name = ticket.value?.list?.coalition?.name || ticket.value?.list?.name || 'Ticket présidentiel';
    return `Découvrez le programme et le profil des candidats du ticket ${name}.`;
  },
})
</script>
