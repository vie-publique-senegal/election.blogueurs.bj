export interface NewsArticle {
  id: string;
  title: string;
  slug?: string;
  date_published: string;
  cover_image?: string;
  description?: string;
  tags?: string[];
  featured?: boolean;
  category?: {
    name: string;
    slug?: string;
  };
}

export interface NewsOptions {
  limit?: number;
  id?: string | Ref<string>;
  featured?: boolean;
}

export const useNews = (options: NewsOptions = {}) => {
  const state = useCollectionState({
    defaultSort: '-date_published',
    defaultItemsPerPage: options.limit || 12,
    syncUrl: !options.id,
  });

  const combinedFilters = computed(() => {
    const val = state.filterValue.value;
    const typeFilterObj = val && val !== 'all' ? { category: val } : {};
    const featuredFilterObj = options.featured ? { featured: 'true' } : {};
    return { ...typeFilterObj, ...featuredFilterObj };
  });

  const collection = useCmsCollection<NewsArticle>({
    collection: 'news',
    id: options.id,
    sort: state.sortBy,
    limit: state.itemsPerPage,
    page: state.currentPage,
    search: state.searchQuery,
    filters: combinedFilters,
  });

  return {
    articles: collection.items,
    article: collection.item,
    loading: collection.loading,
    error: collection.error,
    refresh: collection.refresh,
    currentPage: state.currentPage,
    totalPages: computed(() => collection.pagination.value?.totalPages || 1),
    totalItems: computed(() => (collection.pagination.value as any)?.total || 0),
    setCurrentPage: state.setCurrentPage,
    searchQuery: state.searchQuery,
    setSearchQuery: state.setSearchQuery,
    sortBy: state.sortBy,
    setSortBy: state.setSortBy,
    filterValue: state.filterValue,
    setFilterValue: state.setFilterValue,
    hasActiveFilters: state.hasActiveFilters,
    resetFilters: state.resetFilters,
  };
};

export const useRelatedNews = (
  categorySlug: Ref<string | undefined> | string | undefined,
  excludeId: Ref<string | undefined> | string | undefined,
  limit: number = 3
) => {
  const categoryValue = computed(() => (isRef(categorySlug) ? categorySlug.value : categorySlug));
  const excludeIdValue = computed(() => (isRef(excludeId) ? excludeId.value : excludeId));

  const filters = computed(() => {
    const f: Record<string, string> = {};
    if (categoryValue.value) f.category = categoryValue.value;
    if (excludeIdValue.value) f.exclude = excludeIdValue.value;
    return f;
  });

  const collection = useCmsCollection<NewsArticle>({
    collection: 'news',
    limit,
    filters,
  });

  return {
    articles: collection.items,
    loading: collection.loading,
  };
};
