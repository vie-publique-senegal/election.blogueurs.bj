<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900">
    <div v-if="pending" class="flex items-center justify-center min-h-screen">
      <UIcon name="i-heroicons-arrow-path" class="w-8 h-8 text-primary animate-spin" />
    </div>

    <div
      v-else-if="error"
      class="flex flex-col items-center justify-center min-h-screen text-center px-4"
    >
      <UIcon name="i-heroicons-exclamation-circle" class="w-16 h-16 text-red-500 mb-4" />
      <h1 class="text-xl font-bold text-gray-900 dark:text-white mb-2">Département introuvable</h1>
      <p class="text-gray-500 mb-4">Le département "{{ slug }}" n'existe pas dans la base LEI.</p>
      <NuxtLink to="/carte-electorale" class="text-primary hover:underline font-medium">
        Retour à la carte
      </NuxtLink>
    </div>

    <template v-else-if="departement">
      <div class="hidden sm:block mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-4">
        <UBreadcrumb
          :links="breadcrumbLinks"
          class="text-xs"
        />
      </div>

      <div class="bg-gradient-to-r from-green-600 to-green-800 text-white py-8 px-4">
        <div class="max-w-7xl mx-auto">
          <h1 class="text-2xl sm:text-3xl font-black tracking-tight mb-2">
            {{ departementTitle }}
          </h1>
          <p class="text-green-200 text-sm uppercase tracking-wider">
            LEI 2026
          </p>

          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
            <div class="bg-white/15 rounded-xl p-3 text-center">
              <div class="text-xl sm:text-2xl font-black">{{ formatNumber(departement.inscrits) }}</div>
              <div class="text-[10px] text-green-200 uppercase tracking-wider">Inscrits</div>
            </div>
            <div class="bg-white/15 rounded-xl p-3 text-center">
              <div class="text-xl sm:text-2xl font-black">{{ percentFemmes(departement).toFixed(1) }}%</div>
              <div class="text-[10px] text-green-200 uppercase tracking-wider">Femmes</div>
            </div>
            <div class="bg-white/15 rounded-xl p-3 text-center">
              <div class="text-xl sm:text-2xl font-black">{{ formatNumber(departement.nb_pv) }}</div>
              <div class="text-[10px] text-green-200 uppercase tracking-wider">Postes de vote</div>
            </div>
            <div class="bg-white/15 rounded-xl p-3 text-center">
              <div class="text-xl sm:text-2xl font-black">{{ departement.nb_commune }}</div>
              <div class="text-[10px] text-green-200 uppercase tracking-wider">Communes</div>
            </div>
          </div>
        </div>
      </div>

      <div class="max-w-7xl mx-auto px-4 py-8">
        <h2 class="text-sm font-black text-gray-900 dark:text-white uppercase tracking-wider mb-4">
          Communes du département ({{ departement.nb_commune }})
        </h2>

        <div v-if="pendingCommunes" class="flex justify-center py-8">
          <UIcon name="i-heroicons-arrow-path" class="w-6 h-6 text-gray-400 animate-spin" />
        </div>

        <div
          v-else-if="!communes.length"
          class="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-5"
        >
          <div class="font-bold mb-1">Aucune commune disponible</div>
          <p class="text-sm">Les données LEI de ce département ne sont pas encore publiées.</p>
        </div>

        <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <NuxtLink
            v-for="commune in communes"
            :key="commune.id"
            :to="`/carte-electorale/communes/${commune.slug}`"
            class="bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-lg transition-all p-4 group"
          >
            <div class="flex items-center justify-between mb-3">
              <h3 class="font-bold text-gray-900 dark:text-white group-hover:text-green-600 transition-colors">
                {{ commune.nom }}
              </h3>
              <UIcon
                name="i-heroicons-arrow-right"
                class="w-4 h-4 text-gray-400 group-hover:text-green-600 transition-colors"
              />
            </div>

            <div class="grid grid-cols-2 gap-2 mb-3">
              <div class="bg-gray-50 dark:bg-gray-700 rounded-lg py-2 text-center">
                <div class="text-sm font-bold text-gray-900 dark:text-white">
                  {{ formatNumber(commune.inscrits) }}
                </div>
                <div class="text-[9px] text-gray-500 uppercase">Inscrits</div>
              </div>
              <div class="bg-gray-50 dark:bg-gray-700 rounded-lg py-2 text-center">
                <div class="text-sm font-bold text-gray-900 dark:text-white">
                  {{ commune.nb_arrondissement }}
                </div>
                <div class="text-[9px] text-gray-500 uppercase">Arrondts</div>
              </div>
            </div>

            <div>
              <div class="flex justify-between text-[10px] text-gray-500 mb-1">
                <span>H {{ (100 - percentFemmes(commune)).toFixed(0) }}%</span>
                <span>F {{ percentFemmes(commune).toFixed(0) }}%</span>
              </div>
              <div class="h-1.5 bg-pink-200 rounded-full overflow-hidden">
                <div
                  class="h-full bg-blue-500 rounded-full"
                  :style="{ width: `${100 - percentFemmes(commune)}%` }"
                />
              </div>
            </div>
          </NuxtLink>
        </div>

        <div class="text-center mt-8 text-xs text-gray-400">
          Source : LEI Bénin 2026 · {{ departement.nb_arrondissement }} arrondissements · {{ departement.nb_villages_quartiers }} villages/quartiers
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
const route = useRoute();
const slug = computed(() => route.params.slug as string);

const { fetchDepartementBySlug, fetchCommunes, percentFemmes, formatNumber } =
  useLeiGeo();

const { data: departementData, pending, error } =
  await fetchDepartementBySlug(slug);
const departement = computed(() => departementData.value?.data);

const { data: communesData, pending: pendingCommunes } = await fetchCommunes(
  slug.value
);
const communes = computed(() => communesData.value?.data || []);

const startsWithVowel = (value: string) => /^[aeiouyhàâéèêëîïôöùûü]/i.test(value);
const departmentArticle = (value: string) => {
  if (startsWithVowel(value)) return `de l'${value}`;
  if (["Borgou", "Couffo", "Littoral", "Mono", "Plateau", "Zou"].includes(value)) return `du ${value}`;
  if (["Collines"].includes(value)) return `des ${value}`;
  if (["Donga"].includes(value)) return `de la ${value}`;
  return `de ${value}`;
};

const departementTitle = computed(() =>
  departement.value ? `Département ${departmentArticle(departement.value.nom)}` : "Département"
);

const breadcrumbLinks = computed(() => [
  { label: 'Accueil', to: '/', icon: 'i-heroicons-home' },
  { label: 'Carte LEI', to: '/carte-electorale' },
  { label: 'Départements', to: '/carte-electorale/departements' },
  { label: departement.value?.nom || 'Département' },
]);

useSeoMeta({
  title: computed(() =>
    departement.value
      ? `${departementTitle.value} — LEI Bénin 2026`
      : "Département — LEI Bénin"
  ),
  description: computed(() =>
    departement.value
      ? `${formatNumber(departement.value.inscrits)} inscrits, ${departement.value.nb_commune} communes — Liste électorale 2026`
      : ""
  ),
});
</script>
