export interface SitePartner {
  id: string;
  name: string;
  logo_light?: string;
  logo_dark?: string;
  website: string;
  slug: string;
}

export const useSitePartners = () => {
  const { data, pending, error, refresh } = useFetch<{ data: SitePartner[] }>('/api/site-partners');

  return {
    partners: computed(() => data.value?.data || []),
    loading: computed(() => pending.value),
    error,
    refresh,
  };
};
