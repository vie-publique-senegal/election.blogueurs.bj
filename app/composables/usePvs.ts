export interface ElectionPv {
  id: string | number;
  date_created: string;
  tour: "1" | "2";
  department: string;
  municipality: string;
  bureau: string;
  image?: { id: string } | null;
  election?: { id: number; name: string; year: number } | null;
}

export interface PvOptions {
  limit?: number;
}

export const usePvs = (options: PvOptions = {}) => {
  const department = ref("");
  const municipality = ref("");
  const tour = ref("");

  const state = useCollectionState({
    defaultSort: "-date_created",
    defaultItemsPerPage: options.limit || 12,
    syncUrl: true,
    urlParamsMapping: {
      page: "page",
      sort: "sort",
    },
  });

  const query = computed(() => {
    const params: Record<string, any> = {
      limit: state.itemsPerPage.value,
      page: state.currentPage.value,
    };
    if (department.value) params.department = department.value;
    if (municipality.value) params.municipality = municipality.value;
    if (tour.value) params.tour = tour.value;
    return params;
  });

  const { data, pending, error, refresh } = useFetch("/api/pvs", {
    query,
    watch: [query],
  });

  const pvs = computed<ElectionPv[]>(() => (data.value as any)?.data || []);
  const total = computed<number>(() => (data.value as any)?.total || 0);
  const totalPages = computed(() =>
    Math.max(1, Math.ceil(total.value / state.itemsPerPage.value))
  );

  const setDepartment = (val: string) => {
    department.value = val;
    municipality.value = "";
    state.setCurrentPage(1);
  };

  const setMunicipality = (val: string) => {
    municipality.value = val;
    state.setCurrentPage(1);
  };

  const setTour = (val: string) => {
    tour.value = val;
    state.setCurrentPage(1);
  };

  const hasActiveFilters = computed(
    () => !!department.value || !!municipality.value || !!tour.value
  );

  const resetFilters = () => {
    department.value = "";
    municipality.value = "";
    tour.value = "";
    state.resetFilters();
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
    department,
    municipality,
    tour,
    setDepartment,
    setMunicipality,
    setTour,
    hasActiveFilters,
    resetFilters,
  };
};
