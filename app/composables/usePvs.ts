export interface PvFile {
  id: string;
  type?: string;
  filename_download?: string;
}

export interface Pv {
  id: string;
  title: string;
  slug?: string;
  publish_date: string;
  file?: PvFile | null;
  description?: string;
  type?: string;
  cover_image?: string;
}

export interface PvOptions {
  limit?: number;
}

export const usePvs = (options: PvOptions = {}) => {
  const electionId = ref("");

  const state = useCollectionState({
    defaultSort: "-publish_date",
    defaultItemsPerPage: options.limit || 12,
    syncUrl: true,
    urlParamsMapping: {
      search: "search",
      page: "page",
      sort: "sort",
    },
  });

  const query = computed(() => {
    const params: Record<string, any> = {
      limit: state.itemsPerPage.value,
      page: state.currentPage.value,
      sortBy: state.sortBy.value,
    };
    if (state.searchQuery.value) params.search = state.searchQuery.value;
    if (electionId.value) params.election_id = electionId.value;
    return params;
  });

  const { data, pending, error, refresh } = useFetch("/api/pvs", {
    query,
    watch: [query],
  });

  const pvs = computed<Pv[]>(() => (data.value as any)?.data || []);
  const total = computed<number>(() => (data.value as any)?.total || 0);
  const totalPages = computed(() =>
    Math.max(1, Math.ceil(total.value / state.itemsPerPage.value))
  );

  const setElectionId = (id: string) => {
    electionId.value = id;
    state.setCurrentPage(1);
  };

  return {
    pvs,
    loading: computed(() => pending.value),
    error,
    refresh,
    total,
    totalPages,
    currentPage: state.currentPage,
    setCurrentPage: state.setCurrentPage,
    searchQuery: state.searchQuery,
    setSearchQuery: state.setSearchQuery,
    sortBy: state.sortBy,
    setSortBy: state.setSortBy,
    electionId,
    setElectionId,
    hasActiveFilters: state.hasActiveFilters,
    resetFilters: () => {
      state.resetFilters();
      electionId.value = "";
    },
  };
};
