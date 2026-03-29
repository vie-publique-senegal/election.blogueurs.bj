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
  featured?: boolean;
}

export const useDocuments = (options: DocOptions = {}) => {
  const state = useCollectionState({
    defaultSort: '-publish_date',
    defaultItemsPerPage: options.limit || 12,
    syncUrl: !options.id,
  });

  const combinedFilters = computed(() => {
    const val = state.filterValue.value;
    const typeFilterObj = val && val !== 'all' ? { type: val } : {};
    const featuredFilterObj = options.featured ? { featured: 'true' } : {};
    return { ...typeFilterObj, ...featuredFilterObj };
  });

  const collection = useCmsCollection<Doc>({
    collection: 'documents',
    id: options.id,
    sort: state.sortBy,
    limit: state.itemsPerPage,
    page: state.currentPage,
    search: state.searchQuery,
    filters: combinedFilters,
  });

  return {
    documents: collection.items,
    document: collection.item,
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

export const useRelatedDocuments = (
  type: Ref<string | undefined> | string | undefined,
  excludeId: Ref<string | undefined> | string | undefined,
  limit: number = 3
) => {
  const typeValue = computed(() => (isRef(type) ? type.value : type));
  const excludeIdValue = computed(() => (isRef(excludeId) ? excludeId.value : excludeId));

  const filters = computed(() => {
    const f: Record<string, string> = {};
    if (typeValue.value) f.type = typeValue.value;
    if (excludeIdValue.value) f.exclude = excludeIdValue.value;
    return f;
  });

  const collection = useCmsCollection<Doc>({
    collection: 'documents',
    limit,
    filters,
  });

  return {
    documents: collection.items,
    loading: collection.loading,
  };
};
