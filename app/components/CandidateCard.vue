<template>
  <div class="card-elevated overflow-hidden rounded-2xl bg-white shadow-sm dark:bg-gray-800/90">
    <div class="flex flex-col">
      <!-- Combined Photo Container -->
      <NuxtLink :to="ticketPath" class="relative block h-52 w-full overflow-hidden bg-gray-100 dark:bg-gray-700">
        <!-- President Photo (Left) -->
        <div class="absolute inset-y-0 left-0 w-1/2 overflow-hidden border-r-2 border-white dark:border-gray-800">
          <CmsImage
            v-if="president?.photo"
            :src="president.photo"
            :alt="`${president.first_name} ${president.last_name}`"
            class="h-full w-full object-cover object-top"
            sizes="300px"
            loading="eager"
          />
          <div v-else class="flex h-full w-full items-center justify-center bg-gray-200 dark:bg-gray-600">
            <UIcon name="i-heroicons-user" class="h-16 w-16 text-gray-400" />
          </div>
          <!-- Président label — en haut -->
          <div class="absolute top-2 left-2 bg-primary px-2 py-0.5 text-[10px] font-bold text-white rounded-md uppercase tracking-wider shadow-lg">
            Président
          </div>
        </div>

        <!-- Vice-President Photo (Right) -->
        <div class="absolute inset-y-0 right-0 w-1/2 overflow-hidden">
          <CmsImage
            v-if="vicePresident?.photo"
            :src="vicePresident.photo"
            :alt="`${vicePresident.first_name} ${vicePresident.last_name}`"
            class="h-full w-full object-cover object-top"
            sizes="300px"
            loading="eager"
          />
          <div v-else class="flex h-full w-full items-center justify-center bg-gray-200 dark:bg-gray-600">
            <UIcon name="i-heroicons-user" class="h-16 w-16 text-gray-400" />
          </div>
          <!-- VP label — en haut -->
          <div class="absolute top-2 right-2 bg-accent px-2 py-0.5 text-[10px] font-bold text-accent-foreground rounded-md uppercase tracking-wider shadow-lg">
            {{ vicePresident?.gender === 'female' ? 'Vice-Pdte' : 'Vice-Pdt' }}
          </div>
        </div>

        <!-- Bandeau coalition (bas de la photo) -->
        <div
          class="absolute bottom-0 inset-x-0 flex items-center justify-center gap-2 px-4 py-1.5 text-white font-black tracking-tight"
          :style="{ backgroundColor: list?.coalition?.color || 'hsl(var(--primary))' }"
        >
          <CmsImage
            v-if="list?.coalition?.logo"
            :src="list.coalition.logo"
            class="h-4 w-4 rounded-full object-contain bg-white p-0.5 shrink-0"
            sizes="32px"
          />
          <span class="text-[11px] uppercase tracking-widest truncate">{{ list?.coalition?.name || list?.name }}</span>
        </div>
      </NuxtLink>

      <!-- Content -->
      <div class="p-5 space-y-5 text-center">
        <div class="space-y-4">
          <!-- Président -->
          <div>
            <h3 class="text-[1.7rem] font-black text-gray-900 dark:text-white leading-tight tracking-tight sm:text-[2rem] text-balance break-words">
              {{ president?.first_name }} {{ president?.last_name }}
            </h3>
            <p class="mt-2 text-xs text-primary/90 font-bold uppercase tracking-[0.18em]">Candidat à la Présidence</p>
          </div>

          <div class="mx-auto h-px w-12 bg-gray-200 dark:bg-gray-700" />

          <!-- VP -->
          <div v-if="vicePresident">
            <h4 class="text-[1.35rem] font-bold text-gray-700 dark:text-gray-100 leading-tight tracking-tight sm:text-[1.6rem] text-balance break-words">
              {{ vicePresident?.first_name }} {{ vicePresident?.last_name }}
            </h4>
            <p class="mt-2 text-[11px] text-accent font-bold uppercase tracking-[0.16em]">
              {{ vicePresident?.gender === 'female' ? 'Vice-Présidente' : 'Vice-Président' }}
            </p>
          </div>
          <div v-else class="text-xs text-gray-400 italic">Ticket incomplet</div>
        </div>

        <UButton
          size="sm"
          block
          variant="outline"
          color="primary"
          :to="ticketPath"
          class="rounded-full font-bold text-xs uppercase tracking-widest hover:bg-primary hover:text-white transition-all duration-300"
        >
          Voir le programme
          <UIcon name="i-heroicons-arrow-right" class="ml-1 h-3.5 w-3.5" />
        </UButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  president?: any;
  vicePresident?: any;
  list: any;
  electionSlug?: string;
}

const props = defineProps<Props>();
const route = useRoute();

const normalizeSlug = (value: unknown): string | undefined => {
  if (typeof value !== 'string') return undefined;
  const normalized = value.trim();
  if (!normalized) return undefined;
  if (normalized === 'undefined' || normalized === 'null') return undefined;
  return normalized;
};

const slugElection = computed(() =>
  normalizeSlug(props.electionSlug) || normalizeSlug(route.params.slugElection)
);
const ticketPath = computed(() =>
  slugElection.value
    ? `/${slugElection.value}/candidats/${props.list?.slug || props.list?.id}`
    : `/candidats/${props.list?.slug || props.list?.id}`
);
</script>
