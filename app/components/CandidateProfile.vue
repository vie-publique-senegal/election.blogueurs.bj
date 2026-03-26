<template>
  <div v-if="candidate" class="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
    <!-- Photo -->
    <div class="lg:col-span-1">
      <div class="relative aspect-[3/4] w-full max-w-xs mx-auto overflow-hidden rounded-3xl shadow-2xl bg-gray-100 border border-gray-200 dark:border-gray-700 dark:bg-gray-800/10">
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
          class="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-100 dark:bg-gray-800/10 text-gray-600 dark:text-gray-400 hover:bg-[#1DA1F2]/10 hover:text-[#1DA1F2] transition-colors"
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
          class="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-100 dark:bg-gray-800/10 text-gray-600 dark:text-gray-400 hover:bg-[#1877F2]/10 hover:text-[#1877F2] transition-colors"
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
          class="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-100 dark:bg-gray-800/10 text-gray-600 dark:text-gray-400 hover:bg-[#0A66C2]/10 hover:text-[#0A66C2] transition-colors"
          aria-label="LinkedIn"
        >
          <svg class="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
          </svg>
        </a>
      </div>

      <!-- Biographie -->
      <div v-if="candidate.biography" class="space-y-2">
        <h3 class="text-[10px] font-black uppercase tracking-[0.25em] text-gray-900 dark:text-white">Biographie</h3>
        <div class="h-0.5 w-8 bg-primary rounded-full" />
        <div class="relative">
          <div
            class="prose prose-sm dark:prose-invert max-w-none text-gray-600 dark:text-gray-300 leading-relaxed overflow-hidden"
            :class="candidatePath ? 'max-h-32' : ''"
            v-html="candidate.biography"
          />
          <div
            v-if="candidatePath"
            class="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white dark:from-gray-900 to-transparent pointer-events-none"
          />
        </div>
        <NuxtLink
          v-if="candidatePath"
          :to="candidatePath"
          class="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:text-primary/80 transition-colors mt-1"
        >
          Voir profil complet
          <UIcon name="i-heroicons-arrow-long-right" class="h-4 w-4" />
        </NuxtLink>
      </div>

      <!-- Lien profil complet si pas de biographie -->
      <NuxtLink
        v-if="candidatePath && !candidate.biography"
        :to="candidatePath"
        class="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:text-primary/80 transition-colors mt-1"
      >
        Voir profil complet
        <UIcon name="i-heroicons-arrow-long-right" class="h-4 w-4" />
      </NuxtLink>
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
  candidatePath?: string;
}

const props = defineProps<Props>();

const hasSocial = computed(() =>
  !!(props.candidate?.twitter || props.candidate?.facebook || props.candidate?.linkedin)
);

const formatDate = (dateStr: string) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};
</script>
