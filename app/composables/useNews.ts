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

  const extraFilters = options.featured ? { featured: 'true' } : {};

  const collection = useCmsCollection<NewsArticle>({
    collection: 'news',
    id: options.id,
    sort: state.sortBy,
    limit: state.itemsPerPage,
    page: state.currentPage,
    search: state.searchQuery,
    filters: extraFilters,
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
    hasActiveFilters: state.hasActiveFilters,
    resetFilters: state.resetFilters,
  };
};
