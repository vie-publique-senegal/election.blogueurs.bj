export interface NewsArticle {
  id: string;
  title: string;
  slug?: string;
  date_published: string;
  cover_image?: string;
  description?: string;
  category?: {
    name: string;
    slug?: string;
  };
}

export interface NewsOptions {
  limit?: number;
  id?: string | Ref<string>;
}

export const useNews = (options: NewsOptions = {}) => {
  const state = useCollectionState({
    defaultSort: '-date_published',
    defaultItemsPerPage: options.limit || 9,
    syncUrl: !options.id, // Only sync URL if not fetching a specific ID
  });

  const collection = useCmsCollection<NewsArticle>({
    collection: 'news',
    id: options.id,
    sort: state.sortBy,
    limit: state.itemsPerPage,
    page: state.currentPage,
    search: state.searchQuery,
  });

  return {
    articles: collection.items,
    article: collection.item,
    loading: collection.loading,
    error: collection.error,
    refresh: collection.refresh,
    currentPage: state.currentPage,
    totalPages: computed(() => collection.pagination.value?.totalPages || 1),
    setCurrentPage: state.setCurrentPage,
  };
};
