/**
 * Types pour les données LEI (Liste Électorale Informatisée)
 */
export interface LeiDepartement {
  id: string;
  nom: string;
  slug: string;
  inscrits: number;
  hommes: number;
  femmes: number;
  nb_pv: number;
  nb_cv: number;
  nb_commune: number;
  nb_arrondissement: number;
  nb_villages_quartiers: number;
}

export interface LeiCommune {
  id: string;
  nom: string;
  slug: string;
  departement_slug: string;
  circonscription_lei?: number | LeiCirconscription | null;
  inscrits: number;
  hommes: number;
  femmes: number;
  nb_pv: number;
  nb_cv: number;
  nb_arrondissement: number;
  nb_villages_quartiers: number;
}

export interface LeiArrondissement {
  id: string;
  nom: string;
  slug: string;
  commune_slug: string;
  departement_slug: string;
  inscrits: number;
  hommes: number;
  femmes: number;
  nb_pv: number;
  nb_cv: number;
  nb_villages_quartiers: number;
}

export interface LeiVillage {
  id: string;
  nom: string;
  slug: string;
  arrondissement_slug: string;
  commune_slug: string;
  departement_slug: string;
  inscrits: number;
  hommes: number;
  femmes: number;
  nb_pv: number;
  nb_cv: number;
}

export interface LeiCirconscription {
  id: number;
  name: string;
  slug?: string;
  type?: string;
  nationale_type?: string;
  seats?: number;
  region?: string;
  parent?: number | null;
}

/**
 * Composable pour récupérer les données LEI Bénin 2026
 */
export const useLeiGeo = () => {
  /**
   * Récupère tous les départements
   */
  const fetchDepartements = () => {
    return useAsyncData<{ data: LeiDepartement[] }>(
      "lei-departements",
      () => $fetch("/api/lei/departements"),
      { 
        default: () => ({ data: [] }),
        getCachedData: (key, nuxtApp) => nuxtApp.payload.data[key] || nuxtApp.static.data[key]
      }
    );
  };

  /**
   * Récupère toutes les communes (optionnellement filtrées par département)
   */
  const fetchCommunes = (departementSlug?: string) => {
    const key = departementSlug
      ? `lei-communes-${departementSlug}`
      : "lei-communes-all";
    const url = departementSlug
      ? `/api/lei/communes?departement_slug=${departementSlug}`
      : "/api/lei/communes";

    return useAsyncData<{ data: LeiCommune[] }>(key, () => $fetch(url), {
      default: () => ({ data: [] }),
      getCachedData: (key, nuxtApp) => nuxtApp.payload.data[key] || nuxtApp.static.data[key]
    });
  };

  /**
   * Récupère toutes les circonscriptions LEI
   */
  const fetchCirconscriptions = () => {
    return useAsyncData<{ data: LeiCirconscription[] }>(
      "lei-circonscriptions",
      () => $fetch("/api/lei/circonscriptions"),
      { 
        default: () => ({ data: [] }),
        getCachedData: (key, nuxtApp) => nuxtApp.payload.data[key] || nuxtApp.static.data[key]
      }
    );
  };

  /**
   * Récupère les détails d'une commune par slug
   */
  const fetchCommuneBySlug = (slug: string | Ref<string>) => {
    const resolvedSlug = computed(() => unref(slug));
    return useAsyncData<{ data: LeiCommune }>(
      `lei-commune-${resolvedSlug.value}`,
      () => $fetch(`/api/lei/commune/${resolvedSlug.value}`),
      { watch: [resolvedSlug] }
    );
  };

  /**
   * Récupère les détails d'un département par slug
   */
  const fetchDepartementBySlug = (slug: string | Ref<string>) => {
    const resolvedSlug = computed(() => unref(slug));
    return useAsyncData<{ data: LeiDepartement }>(
      `lei-departement-${resolvedSlug.value}`,
      () => $fetch(`/api/lei/departement/${resolvedSlug.value}`),
      { watch: [resolvedSlug] }
    );
  };

  /**
   * Récupère les arrondissements d'une commune
   */
  const fetchArrondissements = (communeSlug: string) => {
    return useAsyncData<{ data: LeiArrondissement[] }>(
      `lei-arrondissements-${communeSlug}`,
      () => $fetch(`/api/lei/arrondissements?commune_slug=${communeSlug}`),
      { default: () => ({ data: [] }) }
    );
  };

  /**
   * Récupère les villages/quartiers d'un arrondissement (lazy load)
   */
  const fetchVillages = async (
    communeSlug: string,
    arrondissementSlug: string
  ): Promise<LeiVillage[]> => {
    const response = await $fetch<{ data: LeiVillage[] }>(
      `/api/lei/villages?commune_slug=${communeSlug}&arrondissement_slug=${arrondissementSlug}`
    );
    return response.data;
  };

  /**
   * Calcule le pourcentage de femmes
   */
  const percentFemmes = (item: { hommes?: number; femmes?: number } | undefined): number => {
    if (!item) return 0;
    const hommes = item.hommes ?? 0;
    const femmes = item.femmes ?? 0;
    const total = hommes + femmes;
    if (total === 0) return 0;
    return Math.round((femmes / total) * 1000) / 10;
  };

  /**
   * Formate un nombre avec séparateur de milliers (format français)
   */
  const formatNumber = (n: number | undefined | null): string => {
    if (n === null || n === undefined) return '0';
    return Number(n).toLocaleString("fr-FR");
  };

  return {
    fetchDepartements,
    fetchCommunes,
    fetchCirconscriptions,
    fetchCommuneBySlug,
    fetchDepartementBySlug,
    fetchArrondissements,
    fetchVillages,
    percentFemmes,
    formatNumber,
  };
};
