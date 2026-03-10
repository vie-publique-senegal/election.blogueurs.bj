export interface Doc {
  id: string;
  title: string;
  slug?: string;
  publish_date: string;
  file?: string;
  description?: string;
  type?: string;
  cover_image?: string;
}

export interface DocOptions {
  limit?: number;
  id?: string | Ref<string>;
}

export const useDocuments = (options: DocOptions = {}) => {
  const state = useCollectionState({
    defaultSort: '-publish_date',
    defaultItemsPerPage: options.limit || 9,
    syncUrl: !options.id, // Only sync URL if not fetching a specific ID
  });

  const collection = useCmsCollection<Doc>({
    collection: 'documents',
    id: options.id,
    sort: state.sortBy,
    limit: state.itemsPerPage,
    page: state.currentPage,
    search: state.searchQuery,
  });

  return {
    documents: collection.items,
    document: collection.item,
    loading: collection.loading,
    error: collection.error,
    refresh: collection.refresh,
    currentPage: state.currentPage,
    totalPages: computed(() => collection.pagination.value?.totalPages || 1),
    setCurrentPage: state.setCurrentPage,
  };
};
