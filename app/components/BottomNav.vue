<template>
  <div>
    <!-- Backdrop -->
    <Transition name="fade">
      <div
        v-if="menuOpen"
        class="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
        @click="menuOpen = false"
      />
    </Transition>

    <!-- Menu panel -->
    <Transition name="slide-up">
      <div
        v-if="menuOpen"
        class="fixed bottom-16 left-0 right-0 z-40 lg:hidden bg-background border-t border-border rounded-t-3xl shadow-2xl max-h-[70vh] overflow-y-auto"
      >
        <div class="p-4 space-y-1">
          <div class="flex items-center justify-between px-2 mb-3">
            <p
              class="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400"
            >
              Navigation
            </p>
            <button
              class="p-1 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              @click="menuOpen = false"
            >
              <UIcon name="i-heroicons-x-mark" class="h-5 w-5" />
            </button>
          </div>
          <NuxtLink
            v-for="link in menuLinks"
            :key="link.to"
            :to="link.to"
            class="flex items-center gap-3 p-3 rounded-2xl hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors group"
            @click="menuOpen = false"
          >
            <div
              class="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors"
            >
              <UIcon :name="link.icon" class="h-4 w-4 text-primary" />
            </div>
            <div class="min-w-0">
              <p
                class="text-sm font-bold text-gray-900 dark:text-white leading-none"
              >
                {{ link.text }}
              </p>
              <p class="text-xs text-gray-500 mt-0.5 truncate">
                {{ link.description }}
              </p>
            </div>
            <UIcon
              name="i-heroicons-chevron-right"
              class="h-4 w-4 text-gray-300 ml-auto shrink-0"
            />
          </NuxtLink>
        </div>
      </div>
    </Transition>

    <!-- Nav bar -->
    <nav
      class="fixed bottom-0 left-0 right-0 z-50 lg:hidden bg-background/95 backdrop-blur-xl border-t border-border shadow-2xl safe-area-inset-bottom"
    >
      <div class="flex items-stretch h-16">
        <NuxtLink
          v-for="link in resolvedNavItems"
          :key="link.to"
          :to="link.to"
          class="flex flex-1 flex-col items-center justify-center gap-0.5 text-gray-400 dark:text-gray-500 transition-all duration-200 active:scale-95"
          active-class="text-primary"
        >
          <UIcon
            :name="link.icon"
            class="h-5 w-5 transition-transform duration-200"
          />
          <span
            class="text-[9px] font-bold uppercase tracking-widest leading-none"
            >{{ link.text }}</span
          >
        </NuxtLink>

        <!-- Bouton Menu (toujours en dernier) -->
        <button
          class="flex flex-1 flex-col items-center justify-center gap-0.5 transition-all duration-200 active:scale-95"
          :class="
            menuOpen ? 'text-primary' : 'text-gray-400 dark:text-gray-500'
          "
          @click="menuOpen = !menuOpen"
        >
          <UIcon
            name="i-heroicons-squares-2x2"
            class="h-5 w-5 transition-transform duration-200"
          />
          <span
            class="text-[9px] font-bold uppercase tracking-widest leading-none"
            >Menu</span
          >
        </button>
      </div>
    </nav>
  </div>
</template>

<script setup lang="ts">
import { useElections } from "~/composables/useElections";
import {
  useFeatureFlags,
  type FeatureFlags,
} from "~/composables/useFeatureFlags";

type NavItemKey =
  | "home"
  | "news"
  | "candidates"
  | "documents"
  | "pvs"
  | "map"
  | "incidents";

const props = withDefaults(
  defineProps<{
    /** Items à afficher dans la barre (4 max). Le bouton Menu est toujours ajouté en 5e position. */
    items?: NavItemKey[];
  }>(),
  {
    items: () => ["home", "news", "candidates", "pvs"],
  },
);

const { isEnabled } = useFeatureFlags();
const route = useRoute();
const { elections } = useElections();
const slugElection = computed(() => elections.value?.[0]?.slug);

const REGISTRY = computed<
  Record<NavItemKey, { text: string; to: string; icon: string }>
>(() => ({
  home: { text: "Accueil", to: "/", icon: "i-heroicons-home" },
  candidates: {
    text: "Candidats",
    to: slugElection.value ? `/${slugElection.value}/candidats` : "/candidats",
    icon: "i-heroicons-user-group",
  },
  news: { text: "Actus", to: "/actualites", icon: "i-heroicons-newspaper" },
  map: {
    text: "Carte",
    to: "/carte-electorale",
    icon: "i-heroicons-map",
  },
  documents: {
    text: "Documents",
    to: "/documents",
    icon: "i-heroicons-document-text",
  },
  pvs: { text: "PVs", to: "/pvs", icon: "i-heroicons-document-check" },
  incidents: {
    text: "Signalements",
    to: "/signalements",
    icon: "i-heroicons-flag",
  },
}));

// 'pvs' se replie automatiquement sur 'map' si le flag est désactivé
const resolvedNavItems = computed(() =>
  props.items.map((key) =>
    key === "pvs" && !isEnabled("pvs")
      ? REGISTRY.value.map
      : REGISTRY.value[key],
  ),
);

const ALL_MENU_LINKS = computed<
  {
    text: string;
    to: string;
    icon: string;
    description: string;
    flag: keyof FeatureFlags | null;
  }[]
>(() => [
  {
    text: "Élections",
    to: "/elections",
    icon: "i-heroicons-archive-box",
    description: "Liste des différentes élections",
    flag: null,
  },
  {
    text: "Candidats",
    to: slugElection.value ? `/${slugElection.value}/candidats` : "/candidats",
    icon: "i-heroicons-user-group",
    description: "Profils des candidats et binômes",
    flag: null,
  },
  {
    text: "Carte Électorale",
    to: "/carte-electorale",
    icon: "i-heroicons-map",
    description: "Données par département et commune",
    flag: null,
  },
  {
    text: "Actualités",
    to: "/actualites",
    icon: "i-heroicons-newspaper",
    description: "Dernières informations électorales",
    flag: null,
  },
  {
    text: "Documents",
    to: "/documents",
    icon: "i-heroicons-document-text",
    description: "Documents officiels et code électoral",
    flag: null,
  },
  {
    text: "Guide Électoral",
    to: "/guide-electoral",
    icon: "i-heroicons-book-open",
    description: "Comment exercer votre droit de vote",
    flag: null,
  },
  {
    text: "PVs",
    to: "/pvs",
    icon: "i-heroicons-document-check",
    description: "Procès-verbaux officiels",
    flag: "pvs",
  },
  {
    text: "Signalements",
    to: "/signalements",
    icon: "i-heroicons-flag",
    description: "Signaler un incident électoral",
    flag: "incidents",
  },
  {
    text: "À propos",
    to: "/a-propos",
    icon: "i-heroicons-information-circle",
    description: "En savoir plus sur la plateforme",
    flag: null,
  },
]);

const menuLinks = computed(() =>
  ALL_MENU_LINKS.value.filter(
    (link) => link.flag === null || isEnabled(link.flag),
  ),
);

const menuOpen = ref(false);

// Fermer le menu à la navigation
watch(
  () => route.path,
  () => {
    menuOpen.value = false;
  },
);
</script>

<style scoped>
.slide-up-enter-active,
.slide-up-leave-active {
  transition:
    transform 0.3s cubic-bezier(0.32, 0.72, 0, 1),
    opacity 0.2s ease;
}
.slide-up-enter-from,
.slide-up-leave-to {
  transform: translateY(100%);
  opacity: 0;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
