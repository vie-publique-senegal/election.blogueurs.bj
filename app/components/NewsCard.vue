<template>
  <UCard class="card-elevated group overflow-hidden border border-gray-200 dark:border-gray-700 transition-all duration-300 dark:bg-gray-800/10">
    <NuxtLink :to="`/actualites/${article.slug}`" class="flex flex-col">
      <!-- Image container with overlay -->
      <div class="relative h-48 w-full overflow-hidden sm:h-56">
        <CmsImage
          :src="article.cover_image"
          :alt="article.title"
          class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          sizes="400px"
        />
        
        <!-- Category Badge overlay -->
        <div v-if="article.category?.name" class="absolute top-4 left-4">
          <span class="inline-flex items-center rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-xl backdrop-blur-sm">
            {{ article.category.name }}
          </span>
        </div>
        
        <!-- Gradient Overlay -->
        <div class="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>

      <!-- Content -->
      <div class="flex flex-col p-5 space-y-3">
        <div class="flex items-center gap-2 text-[10px] font-bold text-primary uppercase tracking-widest">
           <UIcon name="i-heroicons-calendar" class="h-3 w-3" />
           <span>{{ formatDate(article.date_published) }}</span>
        </div>
        
        <h3 class="line-clamp-2 text-base font-bold text-gray-900 group-hover:text-primary transition-colors dark:text-white leading-tight tracking-tight h-10">
          {{ article.title }}
        </h3>
        
        <div class="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-700 mt-auto">
          <span class="text-[10px] font-bold text-gray-500 uppercase tracking-widest transition-colors group-hover:text-primary">Lire la suite</span>
          <UIcon name="i-heroicons-arrow-right" class="h-4 w-4 text-gray-400 translate-x-0 transition-transform group-hover:translate-x-1 group-hover:text-primary" />
        </div>
      </div>
    </NuxtLink>
  </UCard>
</template>

<script setup lang="ts">
interface Props {
  article: any;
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
