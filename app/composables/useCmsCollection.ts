export interface CmsCollectionOptions {
  collection: string;
  id?: string | Ref<string>;
  fields?: string[];
  filters?: Record<string, any> | Ref<Record<string, any>>;
  sort?: Ref<string> | string;
  limit?: Ref<number> | number;
  page?: Ref<number> | number;
  search?: Ref<string> | string;
  transform?: (data: any) => any;
}

export const useCmsCollection = <T>(options: CmsCollectionOptions) => {
  const {
    collection,
    id,
    fields = [],
    filters = {},
    sort = '-publish_date',
    limit = 10,
    page = 1,
    search = '',
    transform,
  } = options;
  const query = computed(() => {
    const params: Record<string, any> = {};
    if (!unref(id)) {
      params.limit = unref(limit);
      params.page = unref(page);
      params.sortBy = unref(sort);
    }
    const resolvedFilters = unref(filters);
    if (resolvedFilters && Object.keys(resolvedFilters).length > 0) {
      Object.keys(resolvedFilters).forEach((key) => {
        if (resolvedFilters[key] !== undefined && resolvedFilters[key] !== '') {
          params[key] = resolvedFilters[key];
        }
      });
    }
    const searchValue = unref(search);
    if (searchValue) {
      params.search = searchValue;
    }
    if (fields.length > 0) {
      params.fields = fields.join(',');
    }

    return params;
  });
  const url = computed(() => {
    const _id = unref(id);
    if (_id) {
      return `/api/${collection}/${_id}`;
    } else {
      return `/api/${collection}`;
    }
  });
  const { data, pending, error, refresh } = useFetch(url, {
    query: computed(() => (unref(id) ? undefined : query.value)),
    transform: (response: any) => {
      let items: any[] = [];
      let paginationData = {};

      if (unref(id)) {
        items = [response.data || response.item || response];
        paginationData = {
          page: 1,
          limit: 1,
          total: 1,
          totalPages: 1,
        };
      } else {
        items = response.data || response.items || [];
        paginationData = response.pagination || {
          page: unref(page),
          limit: unref(limit),
          total: response.total || items.length,
          totalPages: response.totalPages || Math.ceil((response.total || items.length) / unref(limit)),
        };
      }

      const baseData = {
        items,
        pagination: paginationData,
      };

      return transform ? transform(baseData) : baseData;
    },
  });
  watch(query, () => refresh());

  return {
    items: computed(() => data.value?.items || []) as ComputedRef<T[]>,
    item: computed(() => data.value?.items[0] as T | undefined),
    loading: computed(() => pending.value),
    pagination: computed(() => data.value?.pagination),
    error,
    refresh,
  };
};
