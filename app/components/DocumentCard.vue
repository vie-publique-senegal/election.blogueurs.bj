<template>
  <UCard class="card-elevated group overflow-hidden border border-gray-200 dark:border-gray-700 transition-all duration-300 dark:bg-gray-800/10">
    <NuxtLink :to="`/documents/${document.slug || document.id}`" class="flex items-start p-4 gap-4">
      <!-- Icon/Cover -->
      <div v-if="document.cover_image" class="relative h-28 w-20 flex-shrink-0 overflow-hidden rounded-lg shadow-md transition-transform duration-500 group-hover:scale-105">
        <CmsImage
          :src="document.cover_image"
          :alt="document.title"
          class="h-full w-full object-cover"
          sizes="200px"
        />
        <div class="absolute inset-0 bg-primary/10 transition-opacity opacity-0 group-hover:opacity-100 duration-300" />
      </div>
      <div v-else class="flex h-28 w-20 flex-shrink-0 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-800/10 shadow-sm group-hover:bg-primary/10 transition-colors duration-300">
        <UIcon name="i-heroicons-document-text" class="h-10 w-10 text-gray-400 group-hover:text-primary transition-colors" />
      </div>

      <!-- Content -->
      <div class="flex flex-col flex-1 space-y-2 py-1">
        <div class="flex items-center gap-2">
            <span v-if="document.type" class="inline-flex items-center rounded-full bg-accent/20 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-accent-foreground border border-accent/30 shadow-sm backdrop-blur-sm">
              {{ document.type }}
            </span>
            <span class="text-[9px] font-bold text-gray-500 uppercase tracking-widest">{{ formatDate(document.publish_date) }}</span>
        </div>
        
        <h3 class="line-clamp-2 text-sm font-bold text-gray-900 group-hover:text-primary transition-colors dark:text-white leading-snug tracking-tight">
          {{ document.title }}
        </h3>
        
        <p class="line-clamp-2 text-[11px] text-gray-500 dark:text-gray-400 group-hover:text-gray-600 transition-colors leading-relaxed">
          {{ document.description }}
        </p>
        
        <div class="flex items-center gap-2 pt-1 mt-auto">
            <UButton
              size="2xs"
              variant="link"
              color="primary"
              class="px-0 font-bold uppercase tracking-widest text-[9px]"
            >
              Consulter
              <UIcon name="i-heroicons-arrow-down-tray" class="ml-1 h-3 w-3" />
            </UButton>
        </div>
      </div>
    </NuxtLink>
  </UCard>
</template>

<script setup lang="ts">
interface Props {
  document: any;
}

defineProps<Props>();

const formatDate = (dateString: string) => {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
};
</script>
