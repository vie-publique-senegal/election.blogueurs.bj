import { useDebounceFn } from '@vueuse/core';

export interface CollectionStateOptions {
  /** Tri par défaut */
  defaultSort?: string;

  /** Nombre d'items par page par défaut */
  defaultItemsPerPage?: number;

  /** Valeur par défaut du filtre principal */
  defaultFilter?: string;

  /** Synchroniser l'état avec les query params de l'URL */
  syncUrl?: boolean;

  /** Mapping personnalisé des paramètres URL */
  urlParamsMapping?: {
    search?: string;
    filter?: string;
    page?: string;
    sort?: string;
  };

  /** Filtres additionnels spécifiques */
  additionalFilters?: Record<string, any>;
}

export interface CollectionState {
  currentPage: Ref<number>;
  searchQuery: Ref<string>;
  sortBy: Ref<string>;
  filterValue: Ref<string>;
  itemsPerPage: Ref<number>;

  setCurrentPage: (page: number) => void;
  setSearchQuery: (query: string) => void;
  setSortBy: (sort: string) => void;
  setFilterValue: (filter: string) => void;
  setItemsPerPage: (items: number) => void;
  resetFilters: () => void;

  hasActiveFilters: ComputedRef<boolean>;
}

export const useCollectionState = (
  options: CollectionStateOptions = {}
): CollectionState => {
  const route = useRoute();
  const router = useRouter();

  const {
    defaultSort = "-publish_date",
    defaultItemsPerPage = 10,
    defaultFilter = "all",
    syncUrl = true,
    urlParamsMapping = {},
    additionalFilters = {},
  } = options;

  const urlMapping = {
    search: urlParamsMapping.search || "search",
    filter: urlParamsMapping.filter || "filter",
    page: urlParamsMapping.page || "page",
    sort: urlParamsMapping.sort || "sort",
  };

  const currentPage = ref(1);
  const searchQuery = ref("");
  const sortBy = ref(defaultSort);
  const filterValue = ref(defaultFilter);
  const itemsPerPage = ref(defaultItemsPerPage);

  onMounted(() => {
    if (!syncUrl) return;

    const query = route.query;

    if (query[urlMapping.page]) {
      const page = parseInt(query[urlMapping.page] as string);
      if (!isNaN(page) && page > 0) {
        currentPage.value = page;
      }
    }

    if (query[urlMapping.search]) {
      searchQuery.value = query[urlMapping.search] as string;
    }

    if (query[urlMapping.sort]) {
      sortBy.value = query[urlMapping.sort] as string;
    }

    if (query[urlMapping.filter]) {
      filterValue.value = query[urlMapping.filter] as string;
    }

    Object.keys(additionalFilters).forEach((key) => {
      if (query[key]) {
        additionalFilters[key].value = query[key];
      }
    });
  });

  const updateURL = useDebounceFn(() => {
    if (!syncUrl) return;

    const query: Record<string, string> = {};

    if (currentPage.value > 1) {
      query[urlMapping.page] = currentPage.value.toString();
    }

    if (searchQuery.value && searchQuery.value.trim() !== "") {
      query[urlMapping.search] = searchQuery.value.trim();
    }

    if (sortBy.value !== defaultSort) {
      query[urlMapping.sort] = sortBy.value;
    }

    if (filterValue.value !== defaultFilter) {
      query[urlMapping.filter] = filterValue.value;
    }

    Object.keys(additionalFilters).forEach((key) => {
      const value = additionalFilters[key].value;
      if (
        value !== undefined &&
        value !== null &&
        value !== "" &&
        value !== "all"
      ) {
        query[key] = value;
      }
    });

    router.replace({ query });
  }, 300);

  if (syncUrl) {
    watch(
      [currentPage, searchQuery, sortBy, filterValue],
      () => {
        updateURL();
      },
      { deep: true }
    );

    Object.values(additionalFilters).forEach((filter: any) => {
      if (isRef(filter)) {
        watch(filter, updateURL);
      }
    });
  }

  const setCurrentPage = (page: number) => {
    if (page > 0) {
      currentPage.value = page;
    }
  };

  const setSearchQuery = (query: string) => {
    searchQuery.value = query;
    currentPage.value = 1;
  };

  const setSortBy = (sort: string) => {
    sortBy.value = sort;
  };

  const setFilterValue = (filter: string) => {
    filterValue.value = filter;
    currentPage.value = 1;
  };

  const setItemsPerPage = (items: number) => {
    if (items > 0) {
      itemsPerPage.value = items;
      currentPage.value = 1;
    }
  };

  const resetFilters = () => {
    currentPage.value = 1;
    searchQuery.value = "";
    sortBy.value = defaultSort;
    filterValue.value = defaultFilter;

    Object.keys(additionalFilters).forEach((key) => {
      if (isRef(additionalFilters[key])) {
        additionalFilters[key].value =
          options.additionalFilters?.[key] || "all";
      }
    });
  };

  const hasActiveFilters = computed(() => {
    const hasSearch = searchQuery.value !== "";
    const hasFilter = filterValue.value !== defaultFilter;
    const hasSort = sortBy.value !== defaultSort;

    const hasAdditionalFilters = Object.values(additionalFilters).some(
      (filter: any) => {
        if (isRef(filter)) {
          const value = filter.value;
          return value !== "" && value !== "all" && value !== undefined;
        }
        return false;
      }
    );

    return hasSearch || hasFilter || hasSort || hasAdditionalFilters;
  });

  return {
    currentPage,
    searchQuery,
    sortBy,
    filterValue,
    itemsPerPage,

    setCurrentPage,
    setSearchQuery,
    setSortBy,
    setFilterValue,
    setItemsPerPage,
    resetFilters,

    hasActiveFilters,
  };
};
