<template>
  <div v-if="ticketsWithResults.length > 0" class="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
    <div class="flex flex-col md:flex-row gap-8 items-center bg-white dark:bg-gray-800/10 p-6 sm:p-8 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden relative">
      <!-- Decorative background -->
      <div class="absolute -top-24 -right-24 w-48 h-48 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
      <div class="absolute -bottom-24 -left-24 w-48 h-48 bg-accent/5 rounded-full blur-3xl pointer-events-none" />

      <!-- Left: Pie Chart Section -->
      <div class="w-full md:w-2/5 flex flex-col items-center">
        <h3 class="text-xs font-black uppercase tracking-[0.2em] text-gray-400 mb-6 w-full text-center md:text-left">
          Répartition des voix
        </h3>
        <div class="relative w-full max-w-[280px] aspect-square group">
          <ClientOnly>
            <Pie
              :data="chartData"
              :options="chartOptions"
            />
            <template #fallback>
              <div class="flex items-center justify-center h-full w-full">
                <div class="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
              </div>
            </template>
          </ClientOnly>
          <div class="absolute inset-0 flex items-center justify-center pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300">
             <div class="bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm p-3 rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 text-center">
               <p class="text-[10px] font-black uppercase tracking-widest text-primary mb-1">Total</p>
               <p class="text-lg font-black text-gray-900 dark:text-white">{{ formatNumber(totalVotes) }}</p>
             </div>
          </div>
        </div>
      </div>
      <!-- Right: Main Table Section -->
      <div class="w-full md:w-3/5 space-y-4">
        <div class="flex items-center justify-between mb-2">
          <h3 class="text-xs font-black uppercase tracking-[0.2em] text-gray-400">
            Résultats détaillés
          </h3>
          <div class="flex gap-2">
            <UButton
              v-for="sortOption in [{key: 'voix', label: 'Voix'}, {key: 'pourcentage', label: '%'}]"
              :key="sortOption.key"
              size="xs"
              variant="ghost"
              :color="sortBy === sortOption.key ? 'primary' : 'gray'"
              class="text-[9px] font-black uppercase tracking-widest px-2"
              @click="toggleSort(sortOption.key)"
            >
              {{ sortOption.label }}
              <UIcon
                v-if="sortBy === sortOption.key"
                :name="sortOrder === 'desc' ? 'i-heroicons-bars-arrow-down' : 'i-heroicons-bars-arrow-up'"
                class="ml-1 h-3 w-3"
              />
            </UButton>
          </div>
        </div>

        <div class="space-y-3">
          <div
            v-for="ticket in sortedTickets"
            :key="ticket.list.id"
            class="group relative flex items-center gap-4 p-3 sm:p-4 bg-gray-50/50 dark:bg-gray-800/10 rounded-2xl border border-gray-100 dark:border-gray-700/50 hover:border-primary/30 dark:hover:border-primary/30 transition-all duration-300 hover:shadow-md"
          >
            <!-- Coalition Indicator -->
            <div
              class="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 rounded-r-full transition-all duration-300 group-hover:h-12"
              :style="{ backgroundColor: ticket.list.coalition?.color || '#CBD5E1' }"
            />

            <!-- Photos/Avatars -->
            <div class="flex -space-x-4 shrink-0 grow-0">
               <div
                 class="relative w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 border-white dark:border-gray-800 overflow-hidden bg-gray-200 dark:bg-gray-700 z-20 cursor-zoom-in group/img"
                 @click="zoomImage(ticket.president, ticket)"
               >
                 <CmsImage
                   v-if="ticket.president?.photo"
                   :src="ticket.president.photo"
                   class="w-full h-full object-cover transition-transform duration-300 group-hover/img:scale-110"
                 />
                 <div v-else class="flex items-center justify-center h-full w-full" :style="{ backgroundColor: ticket.list.coalition?.color || '#94A3B8' }">
                    <span class="text-white font-black text-xs">{{ ticket.president?.last_name?.[0] || 'P' }}</span>
                 </div>
                 <div v-if="ticket.president?.photo" class="absolute inset-0 bg-black/20 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center">
                   <UIcon name="i-heroicons-magnifying-glass-plus" class="text-white w-4 h-4" />
                 </div>
               </div>
               <div
                 v-if="ticket.vicePresident"
                 class="relative w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 border-white dark:border-gray-800 overflow-hidden bg-gray-200 dark:bg-gray-700 z-10 cursor-zoom-in group/img"
                 @click="zoomImage(ticket.vicePresident, ticket)"
               >
                 <CmsImage
                   v-if="ticket.vicePresident?.photo"
                   :src="ticket.vicePresident.photo"
                   class="w-full h-full object-cover transition-transform duration-300 group-hover/img:scale-110"
                 />
                 <div v-else class="flex items-center justify-center h-full w-full opacity-80" :style="{ backgroundColor: ticket.list.coalition?.color || '#94A3B8' }">
                    <span class="text-white font-black text-[10px]">{{ ticket.vicePresident?.last_name?.[0] || 'V' }}</span>
                 </div>
                 <div v-if="ticket.vicePresident?.photo" class="absolute inset-0 bg-black/20 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center">
                   <UIcon name="i-heroicons-magnifying-glass-plus" class="text-white w-4 h-4" />
                 </div>
               </div>
            </div>

            <!-- Candidate Info -->
            <div class="flex-1 min-w-0">
              <div class="flex flex-col sm:flex-row sm:items-baseline sm:gap-2">
                <h4 class="text-sm sm:text-base font-black text-gray-900 dark:text-white">
                  {{ ticket.president?.first_name }} {{ ticket.president?.last_name }}
                </h4>
                <span class="hidden sm:inline text-gray-300 dark:text-gray-600">/</span>
                <span v-if="ticket.vicePresident" class="text-xs font-bold text-gray-500 dark:text-gray-400 sm:block">
                  {{ ticket.vicePresident.first_name }} {{ ticket.vicePresident.last_name }}
                </span>
              </div>
              <p class="text-[10px] font-black uppercase tracking-widest text-primary mt-0.5 bg-primary/5 dark:bg-primary/10 px-2 py-0.5 rounded inline-block">
                {{ ticket.list.coalition?.acronym || ticket.list.coalition?.name || 'Indépendant' }}
              </p>
            </div>

            <!-- Results Data -->
            <div class="text-right shrink-0">
              <p class="text-sm font-black text-gray-900 dark:text-white">
                {{ ticket.list.coalition?.pourcentage ? formatPercent(ticket.list.coalition.pourcentage) + ' %' : '-' }}
              </p>
              <p class="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">
                {{ ticket.list.coalition?.voix ? formatNumber(ticket.list.coalition.voix) : '0' }} voix
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Zoom Modal -->
    <UModal v-model="isModalOpen" :ui="{ width: 'sm:max-w-md' }">
      <div class="p-1 relative group">
        <CmsImage
          v-if="selectedCandidate?.photo"
          :src="selectedCandidate.photo"
          :alt="`${selectedCandidate?.first_name} ${selectedCandidate?.last_name}`"
          class="w-full rounded-xl"
        />
        <div class="p-4 text-center">
          <h4 class="text-lg font-black text-gray-900 dark:text-white">
            {{ selectedCandidate?.first_name }} {{ selectedCandidate?.last_name }}
          </h4>
          <p class="text-xs font-bold uppercase tracking-widest mt-1" :class="isWinner ? 'text-primary' : 'text-gray-500 dark:text-gray-400'">
            <template v-if="isWinner">
              {{ selectedCandidate?.position === 1 ? 'Président' : 'Vice-Président' }}
            </template>
            <template v-else>
              {{ selectedCandidate?.position === 1 ? 'Candidat à la Présidence' : 'Candidat à la Vice-Présidence' }}
            </template>
          </p>
        </div>
        <UButton
          size="sm"
          color="gray"
          variant="ghost"
          icon="i-heroicons-x-mark"
          class="absolute top-4 right-4 bg-white/50 backdrop-blur-md rounded-full"
          @click="isModalOpen = false"
        />
      </div>
    </UModal>
  </div>
</template>

<script setup lang="ts">
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  Colors
} from 'chart.js';
import { Pie } from 'vue-chartjs';
import ChartDataLabels from 'chartjs-plugin-datalabels';

ChartJS.register(ArcElement, Tooltip, Legend, Colors, ChartDataLabels);

const props = defineProps<{
  tickets: any[];
}>();

const ticketsWithResults = computed(() =>
  props.tickets.filter(t => t.list?.coalition?.voix || t.list?.coalition?.pourcentage)
);

const sortBy = ref<'voix' | 'pourcentage'>('pourcentage');
const sortOrder = ref<'asc' | 'desc'>('desc');

// Zoom state
const isModalOpen = ref(false);
const selectedCandidate = ref<any>(null);
const isWinner = ref(false);

const zoomImage = (candidate: any, ticket: any) => {
  if (!candidate?.photo) return;
  selectedCandidate.value = candidate;
  // A ticket is winner if it's the first one in sorted list (desc) and has votes
  isWinner.value = sortedTickets.value[0]?.list?.id === ticket?.list?.id;
  isModalOpen.value = true;
};

const totalVotes = computed(() =>
  ticketsWithResults.value.reduce((acc, t) => acc + (t.list?.coalition?.voix || 0), 0)
);

const formatNumber = (val: number) => new Intl.NumberFormat('fr-FR').format(val);
const formatPercent = (val: number) => new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(val);

const toggleSort = (key: 'voix' | 'pourcentage') => {
  if (sortBy.value === key) {
    sortOrder.value = sortOrder.value === 'desc' ? 'asc' : 'desc';
  } else {
    sortBy.value = key;
    sortOrder.value = 'desc';
  }
};

const sortedTickets = computed(() => {
  return [...ticketsWithResults.value].sort((a, b) => {
    const valA = a.list?.coalition?.[sortBy.value] || 0;
    const valB = b.list?.coalition?.[sortBy.value] || 0;
    return sortOrder.value === 'desc' ? valB - valA : valA - valB;
  });
});

const chartData = computed(() => {
  const data = sortedTickets.value;
  return {
    labels: data.map(t => t.list.coalition?.name || 'Inconnu'),
    datasets: [
      {
        data: data.map(t => t.list.coalition?.pourcentage || 0),
        backgroundColor: data.map(t => t.list.coalition?.color || '#CBD5E1'),
        borderWidth: 2,
        borderColor: '#ffffff',
        hoverOffset: 15,
      }
    ]
  };
});

const chartOptions = computed<any>(() => ({
  responsive: true,
  maintainAspectRatio: true,
  plugins: {
    legend: {
      display: false
    },
    datalabels: {
      color: '#fff',
      font: {
        weight: 'bold' as any,
        size: 12,
        family: 'Inter'
      },
      formatter: (value: number) => {
        return value > 5 ? `${formatPercent(value)}%` : ''; // Don't show if slice too small
      },
      textShadowColor: 'rgba(0,0,0,0.5)',
      textShadowBlur: 4
    },
    tooltip: {
      enabled: true,
      backgroundColor: 'rgba(15, 23, 42, 0.95)',
      titleFont: { size: 12, weight: 'bold' as any, family: 'Inter' },
      bodyFont: { size: 13, weight: 'normal' as any, family: 'Inter' },
      padding: 12,
      cornerRadius: 12,
      displayColors: true,
      callbacks: {
        label: (context: any) => {
          const index = context.dataIndex;
          const ticket = sortedTickets.value[index];
          const pct = ticket.list.coalition?.pourcentage || 0;
          const votes = ticket.list.coalition?.voix || 0;
          return [
            ` ${formatPercent(pct)}%`,
            ` ${formatNumber(votes)} voix`
          ];
        }
      }
    }
  }
}));
</script>ript>

<style scoped>
.truncate {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
