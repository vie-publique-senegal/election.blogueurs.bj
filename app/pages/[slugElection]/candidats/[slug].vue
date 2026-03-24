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

        <!-- Sticky Tabs -->
        <div ref="tabsAnchorRef" />
        <div
          ref="tabsRef"
          :class="[
            'z-40 border-b border-gray-200 dark:border-gray-800 bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm transition-shadow duration-200',
            isTabsSticky ? 'sticky top-[80px] shadow-sm' : ''
          ]"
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
            role="Candidat à la Présidence de la République"
          />
        </div>

        <!-- VP Section -->
        <div v-if="ticket.vicePresident" ref="vpRef" class="pt-6">
          <CandidateProfile
            :candidate="ticket.vicePresident"
            :role="ticket.vicePresident?.gender === 'female' ? 'Candidate à la Vice-Présidence' : 'Candidat à la Vice-Présidence'"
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
const { presidentialTickets, loading } = useElectionCandidates();

const ticket = computed(() =>
  presidentialTickets.value.find(
    t => t.list.slug === route.params.slug || String(t.list.id) === route.params.slug
  )
);

const tabItems = computed(() => {
  const items: { key: string; label: string }[] = [];
  if (ticket.value?.president) {
    items.push({ key: 'president', label: 'Président' });
  }
  if (ticket.value?.vicePresident) {
    const vpLabel = ticket.value.vicePresident.gender === 'female' ? 'Vice-Présidente' : 'Vice-Président';
    items.push({ key: 'vp', label: vpLabel });
  }
  return items;
});

// Sticky tabs logic
const tabsRef = ref<HTMLElement | null>(null);
const tabsAnchorRef = ref<HTMLElement | null>(null);
const presidentRef = ref<HTMLElement | null>(null);
const vpRef = ref<HTMLElement | null>(null);
const activeTab = ref('president');
const isTabsSticky = ref(false);
const isUserScrolling = ref(true);

// Check if tabs should be sticky
const checkStickyState = () => {
  if (!tabsAnchorRef.value) return;
  const rect = tabsAnchorRef.value.getBoundingClientRect();
  isTabsSticky.value = rect.top <= 80; // navbar height
};

// ScrollSpy: detect which section is in view
const updateActiveTab = () => {
  if (!isUserScrolling.value) return;

  const navbarHeight = 80;
  const tabsHeight = 44;
  const offset = navbarHeight + tabsHeight + 20;

  if (vpRef.value) {
    const vpRect = vpRef.value.getBoundingClientRect();
    if (vpRect.top <= offset + 100) {
      activeTab.value = 'vp';
      return;
    }
  }

  activeTab.value = 'president';
};

// Auto-scroll to VP when president section ends
const checkAutoScroll = () => {
  if (!presidentRef.value || !vpRef.value) return;

  const presidentRect = presidentRef.value.getBoundingClientRect();
  const viewportHeight = window.innerHeight;

  // If bottom of president section is near the bottom of viewport, auto-switch
  if (presidentRect.bottom <= viewportHeight + 50 && presidentRect.bottom > 0 && activeTab.value === 'president') {
    const vpRect = vpRef.value.getBoundingClientRect();
    if (vpRect.top > viewportHeight) {
      // VP is still below viewport - don't auto-scroll yet
    }
  }
};

const scrollToTab = (key: string) => {
  isUserScrolling.value = false;
  activeTab.value = key;

  const target = key === 'president' ? presidentRef.value : vpRef.value;
  if (!target) return;

  const navbarHeight = 80;
  const tabsHeight = 44;
  const offset = navbarHeight + tabsHeight + 10;

  const top = target.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top, behavior: 'smooth' });

  setTimeout(() => {
    isUserScrolling.value = true;
  }, 800);
};

onMounted(() => {
  window.addEventListener('scroll', () => {
    checkStickyState();
    updateActiveTab();
    checkAutoScroll();
  }, { passive: true });
});

onUnmounted(() => {
  // Listeners cleaned up by component unmount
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
