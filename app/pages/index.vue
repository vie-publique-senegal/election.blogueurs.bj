<template>
  <div class="space-y-10 pb-24">
    <!-- Hero Section -->
    <CandidateHero />

    <!-- Summary Section -->
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 -mt-4">
      <div
        class="relative overflow-hidden rounded-lg bg-primary/5 dark:bg-primary/10 border border-primary/10 dark:border-primary/20 px-3 py-2 shadow-sm"
      >
        <div class="grid grid-cols-3 divide-x divide-primary/10">
          <div
            v-for="stat in stats"
            :key="stat.label"
            class="flex items-center justify-center gap-2 px-2 py-1.5"
          >
            <UIcon
              :name="stat.icon"
              class="h-3.5 w-3.5 text-primary shrink-0"
            />
            <div class="flex items-baseline gap-1.5">
              <span
                class="text-base sm:text-lg font-black text-gray-900 dark:text-white tracking-tighter leading-none"
                >{{ stat.value }}</span
              >
              <span
                class="text-[8px] font-bold uppercase tracking-wider text-primary/80 leading-none hidden sm:inline"
                >{{ stat.label }}</span
              >
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Featured Tickets (Candidates) -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
      <div
        class="flex flex-col items-center text-center space-y-2 max-w-3xl mx-auto"
      >
        <h2 class="text-xs font-black uppercase tracking-[0.3em] text-primary">
          Les Tickets Présidentiels
        </h2>
        <h3
          class="text-xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-tighter text-balance"
        >
          Découvrez les
          <span
            class="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent"
            >binômes</span
          >
          en lice
        </h3>
        <p class="text-sm text-gray-500 font-medium leading-relaxed">
          Parcourez les profils des binômes de candidats pour l'élection
          présidentielle.
        </p>
      </div>

      <div
        v-if="loadingCandidates"
        class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        <div
          v-for="n in 3"
          :key="n"
          class="h-[320px] rounded-3xl bg-gray-100 dark:bg-gray-800 animate-pulse"
        />
      </div>

      <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <CandidateCard
          v-for="ticket in featuredTickets"
          :key="ticket.list.id"
          :president="ticket.president"
          :vice-president="ticket.vicePresident"
          :list="ticket.list"
        />
      </div>

      <div class="flex justify-center pt-4">
        <UButton
          size="xl"
          color="gray"
          variant="outline"
          to="/candidats"
          class="rounded-full px-10 py-4 font-black text-xs uppercase tracking-[0.2em] hover:bg-primary/5 hover:border-primary transition-all duration-300"
        >
          Voir tous les candidats
          <UIcon name="i-heroicons-user-group" class="ml-2 h-5 w-5" />
        </UButton>
      </div>
    </section>

    <!-- Carte électorale -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div
        class="flex flex-col items-center text-center space-y-2 max-w-3xl mx-auto mb-6"
      >
        <h2 class="text-xs font-black uppercase tracking-[0.3em] text-primary">
          Carte Électorale
        </h2>
        <h3
          class="text-xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-tighter text-balance"
        >
          Données par
          <span
            class="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent"
            >département</span
          >
        </h3>
      </div>
      <div
        class="h-[500px] rounded-2xl overflow-hidden shadow-xl border border-gray-200 dark:border-gray-700"
      >
        <ElectionMap />
      </div>
      <div class="flex justify-center pt-4">
        <UButton
          size="xl"
          color="gray"
          variant="outline"
          to="/carte-electorale"
          class="rounded-full px-10 py-4 font-black text-xs uppercase tracking-[0.2em] hover:bg-primary/5 hover:border-primary transition-all duration-300"
        >
          Explorer la carte complète
          <UIcon name="i-heroicons-map" class="ml-2 h-5 w-5" />
        </UButton>
      </div>
    </section>

    <!-- Actualités & Documents -->
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <!-- Actualités (Col 2/3) -->
        <div class="lg:col-span-2 space-y-10">
          <div
            class="flex items-end justify-between border-b pb-6 border-gray-100 dark:border-gray-800"
          >
            <div class="space-y-4">
              <h2
                class="text-xs font-black uppercase tracking-[0.3em] text-primary"
              >
                Actualité
              </h2>
              <h3
                class="text-2xl font-black text-gray-900 dark:text-white tracking-tighter"
              >
                Dernières Nouvelles
              </h3>
            </div>
            <UButton
              variant="link"
              color="primary"
              to="/actualites"
              class="px-0 font-black uppercase tracking-widest text-[10px]"
            >
              Tout voir
              <UIcon name="i-heroicons-arrow-long-right" class="ml-2 h-4 w-4" />
            </UButton>
          </div>

          <div v-if="loadingNews" class="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div
              v-for="n in 2"
              :key="n"
              class="h-72 rounded-3xl bg-gray-100 dark:bg-gray-800 animate-pulse"
            />
          </div>

          <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <NewsCard
              v-for="article in latestNews.slice(0, 4)"
              :key="article.id"
              :article="article"
            />
          </div>
        </div>

        <!-- Documents (Col 1/3) -->
        <div class="space-y-10">
          <div
            class="flex items-end justify-between border-b pb-6 border-gray-100 dark:border-gray-800"
          >
            <div class="space-y-4">
              <h2
                class="text-xs font-black uppercase tracking-[0.3em] text-accent"
              >
                Documentation
              </h2>
              <h3
                class="text-2xl font-black text-gray-900 dark:text-white tracking-tighter"
              >
                Officiel
              </h3>
            </div>
            <UButton
              variant="link"
              color="gray"
              to="/documents"
              class="px-0 font-black uppercase tracking-widest text-[10px]"
            >
              Tout voir
            </UButton>
          </div>

          <div v-if="loadingDocs" class="space-y-2">
            <div
              v-for="n in 3"
              :key="n"
              class="flex gap-3 rounded-xl bg-white p-2.5 shadow-sm dark:bg-gray-800"
            >
              <div
                class="h-14 w-16 shrink-0 rounded-lg bg-gray-200 dark:bg-gray-700 animate-pulse"
              />
              <div
                class="flex flex-1 flex-col justify-between py-0.5 space-y-2"
              >
                <div
                  class="h-3.5 w-full bg-gray-200 dark:bg-gray-700 animate-pulse rounded"
                />
                <div
                  class="h-2.5 w-24 bg-gray-200 dark:bg-gray-700 animate-pulse rounded"
                />
              </div>
            </div>
          </div>

          <div v-else class="space-y-2">
            <NuxtLink
              v-for="doc in latestDocs.slice(0, 5)"
              :key="doc.id"
              :to="`/documents/${doc.slug}`"
              class="group flex gap-3 rounded-xl bg-white p-2.5 shadow-sm ring-1 ring-gray-100 transition-all active:scale-[0.98] hover:shadow-md dark:bg-gray-800 dark:ring-gray-600"
            >
              <div
                class="h-14 w-16 shrink-0 overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-700"
              >
                <CmsImage
                  v-if="doc.cover_image"
                  :src="doc.cover_image"
                  :alt="doc.title"
                  class="h-full w-full object-cover"
                  loading="lazy"
                  sizes="100px"
                />
                <div
                  v-else
                  class="flex h-full w-full items-center justify-center"
                >
                  <UIcon
                    name="i-heroicons-document-text"
                    class="h-5 w-5 text-gray-300 dark:text-gray-600"
                  />
                </div>
              </div>
              <div class="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                <h4
                  class="line-clamp-2 text-xs font-semibold leading-snug text-gray-900 group-hover:text-primary dark:text-white"
                >
                  {{ doc.title }}
                </h4>
                <time
                  v-if="doc.publish_date"
                  :datetime="doc.publish_date"
                  class="text-[10px] text-gray-400 dark:text-gray-500"
                  >{{ formatDate(doc.publish_date) }}</time
                >
              </div>
              <UIcon
                name="i-heroicons-chevron-right"
                class="h-4 w-4 shrink-0 self-center text-gray-300 dark:text-gray-600"
              />
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useDocuments } from "~/composables/useDocuments";
import { useElectionCandidates } from "~/composables/useElectionCandidates";
import { useNews } from "~/composables/useNews";

// Data Logic
const candidatesStore = useElectionCandidates();
const newsStore = useNews({ limit: 4 });
const docsStore = useDocuments({ limit: 5 });

// Extraction des données réactives
const { presidentialTickets, loading: loadingCandidates } = candidatesStore;
const { articles: latestNews, loading: loadingNews } = newsStore;
const { documents: latestDocs, loading: loadingDocs } = docsStore;

// Await all data for SSR
const [{ data: statsData }] = await Promise.all([
  useAsyncData("homepage-stats", () => $fetch<{ news: number; documents: number; candidates: number }>("/api/stats")),
  candidatesStore.refresh ? candidatesStore.refresh() : Promise.resolve(),
  newsStore.refresh ? newsStore.refresh() : Promise.resolve(),
  docsStore.refresh ? docsStore.refresh() : Promise.resolve(),
]);

const featuredTickets = computed(() => {
  return presidentialTickets.value.slice(0, 3);
});

const formatDate = (dateString: string) => {
  if (!dateString) return "";
  return new Date(dateString).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const stats = computed(() => [
  {
    label: "Tickets candidats",
    value: statsData.value?.candidates ? `${statsData.value.candidates}` : "—",
    icon: "i-heroicons-user-group",
  },
  {
    label: "Documents officiels",
    value: statsData.value?.documents ? `${statsData.value.documents}+` : "—",
    icon: "i-heroicons-document-duplicate",
  },
  {
    label: "Articles",
    value: statsData.value?.news ? `${statsData.value.news}+` : "—",
    icon: "i-heroicons-newspaper",
  },
]);

definePageMeta({
  layout: "default",
});

useSeoMeta({
  title: "Guide Électoral Bénin 2026 — Tout savoir sur la présidentielle",
  description:
    "Plateforme citoyenne sur l'élection présidentielle du Bénin 2026 : candidats, programme, actualités, documents officiels et carte électorale.",
  ogTitle: "Élections Bénin 2026 — Guide Citoyen",
  ogDescription:
    "Suivez la présidentielle béninoise 2026 : candidats, résultats, actualités et documents officiels.",
});
</script>
