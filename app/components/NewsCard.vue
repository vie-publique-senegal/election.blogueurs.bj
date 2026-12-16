<template>
  <NuxtLink
    :to="`/actualites/${article.slug || article.id}`"
    class="group overflow-hidden rounded-2xl bg-white dark:bg-gray-800/10 shadow-sm border border-gray-100 dark:border-gray-700 transition-all hover:shadow-md active:scale-[0.98] flex flex-col h-full"
  >
    <div class="relative w-full pb-[56.25%] shrink-0 overflow-hidden bg-gray-100 dark:bg-gray-800/10">
      <CmsImage
        v-if="article.cover_image"
        :src="article.cover_image"
        :quality="60"
        :alt="article.title"
        class="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        loading="lazy"
        sizes="(min-width: 1024px) 430px, (min-width: 640px) 50vw, 280px"
      />
      <div v-else class="absolute inset-0 flex items-center justify-center">
        <UIcon name="i-heroicons-newspaper" class="h-8 w-8 text-gray-300 dark:text-gray-600" />
      </div>
    </div>
    <div class="p-4 flex flex-col flex-1">
      <div class="mb-2 flex items-center gap-2">
        <span v-if="article.category?.name" class="text-[9px] font-black uppercase tracking-widest text-primary">{{ article.category.name }}</span>     
        <span v-if="article.featured" class="text-[9px] font-black uppercase tracking-widest text-accent">À la une</span>
      </div>
      <h3 class="line-clamp-2 text-sm font-bold leading-snug text-gray-900 dark:text-white group-hover:text-primary transition-colors">{{ article.title }}</h3>
      <time v-if="article.date_published" :datetime="article.date_published" class="mt-auto pt-3 block text-[11px] text-gray-400 dark:text-gray-500">
        {{ formatDate(article.date_published) }}
      </time>
    </div>
  </NuxtLink>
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
    month: 'long',
    year: 'numeric'
  });
};
</script>
