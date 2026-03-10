<template>
  <div v-if="candidate" class="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
    <!-- Photo -->
    <div class="lg:col-span-1">
      <div class="relative aspect-[3/4] w-full max-w-xs mx-auto overflow-hidden rounded-3xl shadow-2xl bg-gray-100 dark:bg-gray-800">
        <CmsImage
          v-if="candidate.photo"
          :src="candidate.photo"
          :alt="`${candidate.first_name} ${candidate.last_name}`"
          class="h-full w-full object-cover object-top"
          sizes="400px"
          loading="eager"
        />
        <div v-else class="flex h-full w-full items-center justify-center">
          <UIcon name="i-heroicons-user" class="h-24 w-24 text-gray-300" />
        </div>
      </div>
    </div>

    <!-- Infos -->
    <div class="lg:col-span-2 space-y-6">
      <!-- Identité -->
      <div class="space-y-2">
        <p class="text-[10px] font-black uppercase tracking-[0.3em] text-primary">{{ role }}</p>
        <h2 class="text-3xl sm:text-4xl font-black tracking-tight text-gray-900 dark:text-white leading-none">
          {{ candidate.first_name }} {{ candidate.last_name }}
        </h2>
        <p v-if="candidate.profession" class="text-sm text-gray-500 font-medium">{{ candidate.profession }}</p>
      </div>

      <!-- Métadonnées -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div v-if="candidate.birthdate" class="flex items-start gap-3 p-4 bg-gray-50 dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800">
          <UIcon name="i-heroicons-calendar-days" class="h-5 w-5 text-primary shrink-0 mt-0.5" />
          <div>
            <p class="text-[9px] font-black uppercase tracking-widest text-gray-400">Date de naissance</p>
            <p class="text-sm font-bold text-gray-900 dark:text-white mt-0.5">{{ formatDate(candidate.birthdate) }}</p>
          </div>
        </div>
        <div v-if="candidate.birthplace" class="flex items-start gap-3 p-4 bg-gray-50 dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800">
          <UIcon name="i-heroicons-map-pin" class="h-5 w-5 text-primary shrink-0 mt-0.5" />
          <div>
            <p class="text-[9px] font-black uppercase tracking-widest text-gray-400">Lieu de naissance</p>
            <p class="text-sm font-bold text-gray-900 dark:text-white mt-0.5">{{ candidate.birthplace }}</p>
          </div>
        </div>
      </div>

      <!-- Biographie -->
      <div v-if="candidate.biography" class="space-y-2">
        <h3 class="text-[10px] font-black uppercase tracking-[0.25em] text-gray-900 dark:text-white">Biographie</h3>
        <div class="h-0.5 w-8 bg-primary rounded-full" />
        <div class="prose prose-sm dark:prose-invert max-w-none text-gray-600 dark:text-gray-300 leading-relaxed" v-html="candidate.biography" />
      </div>

      <!-- Programme -->
      <div v-if="candidate.programme" class="space-y-2 p-6 bg-primary/5 dark:bg-primary/10 rounded-3xl border border-primary/10">
        <h3 class="text-[10px] font-black uppercase tracking-[0.25em] text-primary">Projet de Société</h3>
        <div class="h-0.5 w-8 bg-primary rounded-full mb-4" />
        <div class="prose prose-sm dark:prose-invert max-w-none" v-html="candidate.programme" />
      </div>
    </div>
  </div>
  <div v-else class="text-center py-16 text-gray-400 font-medium italic">
    Informations non disponibles
  </div>
</template>

<script setup lang="ts">
interface Props {
  candidate?: any;
  role?: string;
}

defineProps<Props>();

const formatDate = (dateStr: string) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};
</script>
