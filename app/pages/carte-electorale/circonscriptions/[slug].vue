<template>
  <div class="min-h-screen bg-gray-50 dark:bg-background">
    <div v-if="pendingCirco || pendingCommunes" class="flex items-center justify-center min-h-screen">
      <UIcon name="i-heroicons-arrow-path" class="w-8 h-8 text-primary animate-spin" />
    </div>

    <div
      v-else-if="error || errorCommunes"
      class="flex flex-col items-center justify-center min-h-screen text-center px-4"
    >
      <UIcon name="i-heroicons-exclamation-triangle" class="w-16 h-16 text-amber-500 mb-4" />
      <h1 class="text-xl font-bold text-gray-900 dark:text-white mb-2">Erreur de chargement</h1>
      <p class="text-gray-500 mb-4">Impossible de récupérer les données de la circonscription.</p>
      <UButton color="primary" variant="soft" @click="refreshAll">Réessayer</UButton>
    </div>

    <div
      v-else-if="!circonscription"
      class="flex flex-col items-center justify-center min-h-screen text-center px-4"
    >
      <UIcon name="i-heroicons-exclamation-circle" class="w-16 h-16 text-red-500 mb-4" />
      <h1 class="text-xl font-bold text-gray-900 dark:text-white mb-2">Circonscription introuvable</h1>
      <p class="text-gray-500 mb-4">La circonscription demandee n'existe pas dans la base LEI.</p>
      <NuxtLink :to="`${mapBasePath}/circonscriptions`" class="text-primary hover:underline font-medium">
        Retour aux circonscriptions
      </NuxtLink>
    </div>

    <template v-else>
      <!-- Breadcrumbs Desktop -->
      <div class="hidden sm:block mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-4">
        <UBreadcrumb
          :links="breadcrumbLinks"
          class="text-xs"
        />
      </div>

      <!-- Mobile back button -->
      <div class="sm:hidden sticky top-0 z-40 border-b border-gray-100 bg-white/95 backdrop-blur-sm dark:border-gray-700 dark:bg-background/95">
        <div class="max-w-7xl mx-auto px-4 flex items-center gap-3 py-3">
          <button
            @click="$router.back()"
            class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-600 transition-colors hover:bg-gray-200 active:scale-95 dark:bg-gray-800/10 dark:text-gray-400"
            aria-label="Retour"
          >
            <UIcon name="i-heroicons-arrow-left" class="h-4 w-4" />
          </button>
          <p class="text-xs font-bold text-gray-900 dark:text-white truncate">{{ circonscription?.name || 'Circonscription' }}</p>
        </div>
      </div>

      <div class="bg-gradient-to-r from-green-600 to-green-800 text-white py-8 px-4">
        <div class="max-w-7xl mx-auto">
          <h1 class="text-2xl sm:text-3xl font-black tracking-tight mb-2">
            {{ circonscription?.name || 'Circonscription' }}
          </h1>
          <p class="text-green-200 text-sm uppercase tracking-wider">
            {{ circonscription?.region || 'LEI Benin' }} - LEI 2026
          </p>

          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
            <div class="bg-white/15 rounded-xl p-3 text-center">
              <div class="text-xl sm:text-2xl font-black">{{ circonscription?.seats ?? 0 }}</div>
              <div class="text-[10px] text-green-200 uppercase tracking-wider">Sieges</div>
            </div>
            <div class="bg-white/15 rounded-xl p-3 text-center">
              <div class="text-xl sm:text-2xl font-black">{{ communesForCirconscription.length }}</div>
              <div class="text-[10px] text-green-200 uppercase tracking-wider">Communes</div>
            </div>
          </div>
        </div>
      </div>

      <div class="max-w-7xl mx-auto px-4 py-8">
        <h2 class="text-sm font-black text-gray-900 dark:text-white uppercase tracking-wider mb-4">
          Communes rattachees a la circonscription
        </h2>

        <div
          v-if="!communesForCirconscription.length"
          class="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-5"
        >
          <div class="font-bold mb-1">Aucune commune rattachee</div>
          <p class="text-sm">Aucune commune publiee n'est reliee a cette circonscription.</p>
        </div>

        <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          <NuxtLink
            v-for="entry in communesForCirconscription"
            :key="entry.commune.id"
            :to="`${mapBasePath}/communes/${entry.commune.slug}`"
            class="bg-white dark:bg-gray-800/10 rounded-xl shadow-md hover:shadow-lg transition-all p-4 group"
          >
            <div class="flex items-center justify-between mb-3">
              <h2 class="font-bold text-gray-900 dark:text-white group-hover:text-green-600 transition-colors">
                {{ entry.commune.nom }}
              </h2>
              <UIcon
                name="i-heroicons-arrow-right"
                class="w-4 h-4 text-gray-400 group-hover:text-green-600 transition-colors"
              />
            </div>

            <div class="grid grid-cols-2 gap-2 text-center mb-3">
              <div class="bg-gray-50 dark:bg-gray-800/10 rounded-lg py-2">
                <div class="text-sm font-bold text-gray-900 dark:text-white">
                  {{ formatNumber((entry.commune?.inscrits ?? 0)) }}
                </div>
                <div class="text-[9px] text-gray-500 uppercase">Inscrits</div>
              </div>
              <div class="bg-gray-50 dark:bg-gray-800/10 rounded-lg py-2">
                <div class="text-sm font-bold text-gray-900 dark:text-white">
                  {{ entry.commune?.nb_arrondissement ?? 0 }}
                </div>
                <div class="text-[9px] text-gray-500 uppercase">Arrondts</div>
              </div>
            </div>

            <div v-if="entry.note" class="rounded-lg border border-amber-200 bg-amber-50 px-2 py-1.5 text-xs text-amber-900">
              {{ entry.note }}
            </div>
          </NuxtLink>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { LeiCirconscription, LeiCommune } from "~/composables/useLeiGeo";

const route = useRoute();

const mapBasePath = computed(() => '/carte-electorale');
const slug = computed(() => route.params.slug as string);

const { fetchCirconscriptions, fetchCommunes, formatNumber } = useLeiGeo();

const { data: circonscriptionsData, pending: pendingCirco, error, refresh: refreshCirco } = fetchCirconscriptions();
const { data: communesData, pending: pendingCommunes, error: errorCommunes, refresh: refreshCommunes } = fetchCommunes();

const refreshAll = () => {
  refreshCirco();
  refreshCommunes();
};

const circonscriptions = computed(() => (circonscriptionsData.value?.data || []) as LeiCirconscription[]);
const communes = computed(() => (communesData.value?.data || []) as LeiCommune[]);

const normalize = (value: string): string => {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
};

const circonscription = computed(() =>
  circonscriptions.value.find((item) => item.slug === slug.value)
);

const isCotonouCommune = (commune: LeiCommune) => {
  return `${commune.nom} ${commune.slug}`.toLowerCase().includes('cotonou');
};

const isFifteenth = computed(() => normalize(circonscription.value?.name || '').includes('quinzieme'));
const isSixteenth = computed(() => normalize(circonscription.value?.name || '').includes('seizieme'));

const communesForCirconscription = computed(() => {
  if (!circonscription.value) return [] as Array<{ commune: LeiCommune; note?: string }>;

  const result: Array<{ commune: LeiCommune; note?: string }> = [];

  for (const commune of communes.value) {
    const relation = commune.circonscription_lei;

    if (typeof relation === 'number' && relation === circonscription.value.id) {
      result.push({ commune });
      continue;
    }

    if (relation && typeof relation === 'object') {
      if (relation.slug && relation.slug === circonscription.value.slug) {
        result.push({ commune });
        continue;
      }
      if (relation.id === circonscription.value.id) {
        result.push({ commune });
        continue;
      }
    }

    if (isCotonouCommune(commune) && (isFifteenth.value || isSixteenth.value)) {
      const note = isFifteenth.value
        ? 'Cas particulier Cotonou : arrondissements 1 a 6.'
        : 'Cas particulier Cotonou : arrondissements 7 a 13.';
      result.push({ commune, note });
    }
  }

  const unique = new Map<string, { commune: LeiCommune; note?: string }>();
  for (const item of result) unique.set(item.commune.slug, item);
  return [...unique.values()];
});

const breadcrumbLinks = computed(() => [
  { label: 'Accueil', to: '/', icon: 'i-heroicons-home' },
  { label: 'Carte LEI', to: mapBasePath.value },
  { label: 'Circonscriptions', to: `${mapBasePath.value}/circonscriptions` },
  { label: circonscription.value?.name || 'Circonscription' },
]);

useSeoMeta({
  title: computed(() =>
    circonscription.value
      ? `${circonscription.value.name} - LEI Benin 2026`
      : 'Circonscription - LEI Benin'
  ),
  description: computed(() =>
    circonscription.value
      ? `Circonscription ${circonscription.value.name} : ${communesForCirconscription.value.length} communes rattachées. Données de la Liste Électorale Informatique (LEI) Bénin 2026.`
      : ''
  ),
  ogType: 'website',
});
</script>
