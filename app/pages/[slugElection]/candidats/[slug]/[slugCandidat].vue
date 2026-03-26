<template>
  <div class="pb-24">
    <!-- Breadcrumb (hidden on mobile) -->
    <div class="hidden md:block max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
      <UBreadcrumb
        :links="[
          { label: 'Accueil', to: '/', icon: 'i-heroicons-home' },
          { label: 'Candidats', to: candidatesBasePath },
          { label: ticketName, to: ticketPath },
          { label: candidateName },
        ]"
        class="text-xs"
      />
    </div>

    <!-- Mobile back button -->
    <div class="md:hidden sticky top-0 z-40 border-b border-gray-100 bg-white/95 backdrop-blur-sm dark:border-gray-700 dark:bg-background/95">
      <div class="max-w-5xl mx-auto px-4 flex items-center gap-3 py-3">
        <NuxtLink
          :to="ticketPath"
          class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-600 transition-colors hover:bg-gray-200 active:scale-95 dark:bg-gray-800/10 dark:text-gray-400"
          aria-label="Retour"
        >
          <UIcon name="i-heroicons-arrow-left" class="h-4 w-4" />
        </NuxtLink>
        <p class="text-xs font-bold text-gray-900 dark:text-white truncate">{{ candidateName }}</p>
      </div>
    </div>

    <div class="px-4 sm:px-6 lg:px-8 mx-auto max-w-5xl mt-6 sm:mt-8">
      <!-- Loading -->
      <div v-if="loading" class="space-y-6">
        <div class="h-8 w-48 bg-gray-200 dark:bg-gray-800/10 animate-pulse rounded-xl" />
        <div class="h-[500px] w-full bg-gray-200 dark:bg-gray-800/10 animate-pulse rounded-3xl" />
      </div>

      <!-- Not found -->
      <div v-else-if="!candidate" class="text-center py-20 text-gray-500 font-bold uppercase tracking-widest bg-gray-50 dark:bg-background rounded-3xl">
        Candidat introuvable
      </div>

      <!-- Content -->
      <div v-else class="space-y-10">
        <!-- Header candidat -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <!-- Photo -->
          <div class="lg:col-span-1">
            <div class="relative aspect-[3/4] w-full max-w-xs mx-auto overflow-hidden rounded-3xl shadow-2xl bg-gray-100 border border-gray-200 dark:border-gray-700 dark:bg-gray-800/10">
              <CmsImage
                v-if="candidate.photo"
                :src="candidate.photo"
                :alt="candidateName"
                class="h-full w-full object-cover object-top"
                sizes="500px"
                loading="eager"
              />
              <div v-else class="flex h-full w-full items-center justify-center">
                <UIcon name="i-heroicons-user" class="h-24 w-24 text-gray-300" />
              </div>
            </div>
          </div>

          <!-- Infos -->
          <div class="lg:col-span-2 space-y-6">
            <!-- Coalition badge -->
            <div class="flex items-center gap-2">
              <div
                class="h-1.5 w-1.5 rounded-full"
                :style="{ backgroundColor: candidate.list?.coalition?.color || 'hsl(var(--primary))' }"
              />
              <span class="text-xs font-black uppercase tracking-[0.2em] text-gray-500">
                {{ candidate.list?.coalition?.acronym || candidate.list?.coalition?.name }}
              </span>
            </div>

            <!-- Identité -->
            <div class="space-y-1">
              <p class="text-[10px] font-black uppercase tracking-[0.3em] text-primary">{{ candidateRole }}</p>
              <h1 class="text-3xl sm:text-4xl font-black tracking-tight text-gray-900 dark:text-white leading-none">
                {{ candidateName }}
              </h1>
              <p v-if="candidate.profession" class="text-sm text-gray-500 font-medium mt-1">{{ candidate.profession }}</p>
            </div>

            <!-- Métadonnées -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div v-if="candidate.birthdate" class="flex items-start gap-3 p-4 bg-gray-50 dark:bg-background rounded-2xl border border-gray-100 dark:border-gray-700">
                <UIcon name="i-heroicons-calendar-days" class="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p class="text-[9px] font-black uppercase tracking-widest text-gray-400">Date de naissance</p>
                  <p class="text-sm font-bold text-gray-900 dark:text-white mt-0.5">{{ formatDate(candidate.birthdate) }}</p>
                </div>
              </div>
              <div v-if="candidate.birthplace" class="flex items-start gap-3 p-4 bg-gray-50 dark:bg-background rounded-2xl border border-gray-100 dark:border-gray-700">
                <UIcon name="i-heroicons-map-pin" class="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p class="text-[9px] font-black uppercase tracking-widest text-gray-400">Lieu de naissance</p>
                  <p class="text-sm font-bold text-gray-900 dark:text-white mt-0.5">{{ candidate.birthplace }}</p>
                </div>
              </div>
            </div>

            <!-- Réseaux sociaux -->
            <div v-if="hasSocial" class="flex items-center gap-3">
              <a
                v-if="candidate.twitter"
                :href="candidate.twitter"
                target="_blank"
                rel="noopener noreferrer"
                class="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100 dark:bg-gray-800/10 text-gray-600 dark:text-gray-400 hover:bg-[#1DA1F2]/10 hover:text-[#1DA1F2] transition-colors"
                aria-label="X / Twitter"
              >
                <svg class="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.259 5.631 5.905-5.631Zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
              </a>
              <a
                v-if="candidate.facebook"
                :href="candidate.facebook"
                target="_blank"
                rel="noopener noreferrer"
                class="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100 dark:bg-gray-800/10 text-gray-600 dark:text-gray-400 hover:bg-[#1877F2]/10 hover:text-[#1877F2] transition-colors"
                aria-label="Facebook"
              >
                <svg class="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              </a>
              <a
                v-if="candidate.linkedin"
                :href="candidate.linkedin"
                target="_blank"
                rel="noopener noreferrer"
                class="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100 dark:bg-gray-800/10 text-gray-600 dark:text-gray-400 hover:bg-[#0A66C2]/10 hover:text-[#0A66C2] transition-colors"
                aria-label="LinkedIn"
              >
                <svg class="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                </svg>
              </a>
            </div>
          </div>
        </div>

        <!-- Biographie complète -->
        <section v-if="candidate.biography" class="space-y-3">
          <div class="flex items-center gap-3">
            <h2 class="text-[10px] font-black uppercase tracking-[0.3em] text-gray-900 dark:text-white">Biographie</h2>
            <div class="h-px flex-1 bg-gray-100 dark:bg-gray-800/10" />
          </div>
          <div class="prose prose-sm dark:prose-invert max-w-none text-gray-600 dark:text-gray-300 leading-relaxed" v-html="candidate.biography" />
        </section>

        <!-- Portrait -->
        <section v-if="candidate.portrait" class="space-y-3">
          <div class="flex items-center gap-3">
            <h2 class="text-[10px] font-black uppercase tracking-[0.3em] text-gray-900 dark:text-white">Portrait</h2>
            <div class="h-px flex-1 bg-gray-100 dark:bg-gray-800/10" />
          </div>
          <div class="rounded-2xl bg-gray-50 dark:bg-background p-5 border border-gray-100 dark:border-gray-700">
            <div
              class="prose prose-sm dark:prose-invert max-w-none text-gray-600 dark:text-gray-300 leading-relaxed"
              v-html="candidate.portrait"
            />
          </div>
        </section>

        <!-- Partage -->
        <div class="flex items-center gap-3 pt-2 border-t border-gray-200 dark:border-gray-700">
          <span class="text-xs font-bold text-gray-500 uppercase tracking-widest">Partager</span>
          <ShareButtons :title="candidateName" />
        </div>
      </div>
    </div>

    <ScrollToTopButton />
  </div>
</template>

<script setup lang="ts">
import { useElectionCandidates } from '~/composables/useElectionCandidates';

const route = useRoute();

const normalizeSlug = (value: unknown): string | undefined => {
  if (typeof value !== 'string') return undefined;
  const v = value.trim();
  if (!v || v === 'undefined' || v === 'null') return undefined;
  return v;
};

const slugElection = computed(() => normalizeSlug(route.params.slugElection));
const ticketSlug = computed(() => normalizeSlug(route.params.slug));
const candidatSlug = computed(() => normalizeSlug(route.params.slugCandidat));

const candidatesBasePath = computed(() =>
  slugElection.value ? `/${slugElection.value}/candidats` : '/candidats'
);
const ticketPath = computed(() =>
  slugElection.value && ticketSlug.value
    ? `/${slugElection.value}/candidats/${ticketSlug.value}`
    : candidatesBasePath.value
);

// Récupère l'élection par slug pour filtrer sans restriction de statut
const slugElectionRaw = normalizeSlug(route.params.slugElection);
const { data: electionData } = await useAsyncData(
  `election-candidat-profile-${slugElectionRaw}`,
  () => slugElectionRaw
    ? $fetch<{ data: any }>(`/api/elections/${slugElectionRaw}`)
    : Promise.resolve(null)
);
const electionId = computed(() =>
  electionData.value?.data?.id ? String(electionData.value.data.id) : ''
);

const { allCandidates, loading } = useElectionCandidates({ electionId });

const candidate = computed(() =>
  allCandidates.value.find(c => c.slug === candidatSlug.value || String(c.id) === candidatSlug.value)
);

const candidateName = computed(() =>
  candidate.value
    ? `${candidate.value.first_name} ${candidate.value.last_name}`
    : ''
);

const ticketName = computed(() =>
  candidate.value?.list?.coalition?.name ||
  candidate.value?.list?.name ||
  'Ticket'
);

const candidateRole = computed(() => {
  if (!candidate.value) return '';
  const isFemale = candidate.value.gender === 'F';
  if (candidate.value.position === 1) {
    return isFemale
      ? 'Candidate à la Présidence de la République'
      : 'Candidat à la Présidence de la République';
  }
  return isFemale ? 'Candidate à la Vice-Présidence' : 'Candidat à la Vice-Présidence';
});

const hasSocial = computed(() =>
  !!(candidate.value?.twitter || candidate.value?.facebook || candidate.value?.linkedin)
);

useSchemaOrg([
  definePerson({
    name: () => candidateName.value || undefined,
    birthDate: () => candidate.value?.birthdate,
    birthPlace: () => candidate.value?.birthplace,
    jobTitle: () => candidateRole.value || undefined,
    sameAs: () => [
      candidate.value?.twitter,
      candidate.value?.facebook,
      candidate.value?.linkedin,
    ].filter((v): v is string => !!v),
  }),
])

const formatDate = (dateStr: string) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

const { origin } = useRequestURL()

useSeoMeta({
  title: () => candidateName.value
    ? `${candidateName.value} — ${candidateRole.value} | Élections Bénin 2026`
    : 'Candidats — Élections Bénin 2026',
  description: () => candidateName.value
    ? `Profil complet de ${candidateName.value}, ${candidateRole.value.toLowerCase()} pour l'élection présidentielle 2026 au Bénin.`
    : '',
  ogTitle: () => candidateName.value ? `${candidateName.value} — Présidentielle Bénin 2026` : '',
  ogDescription: () => candidateName.value ? `Découvrez le profil de ${candidateName.value}, ${candidateRole.value.toLowerCase()}.` : '',
})

defineOgImageComponent('ElectionBenin', {
  title: () => candidateName.value,
  label: () => candidateRole.value,
  meta: () => candidate.value?.list?.coalition?.acronym || candidate.value?.list?.coalition?.name,
})

useHead(
  () => {
    if (!candidate.value?.photo) return {}
    const img = `${origin}/cms/${candidate.value.photo}?width=1200&height=630&fit=cover`
    return {
      meta: [
        { property: 'og:image', content: img },
        { name: 'twitter:image', content: img },
        { name: 'twitter:image:src', content: img },
      ],
    }
  },
  { tagPriority: 'critical' }
)
</script>
