import { readItems } from "@directus/sdk";

/**
 * GET /api/lei/arrondissements
 * Retourne la liste des arrondissements avec statistiques LEI 2026
 * Query params:
 *   - commune_slug (optionnel): filtre par commune
 *   - departement_slug (optionnel): filtre par département
 */
export default cachedHandler(
  async (event) => {
    const query = getQuery(event);
    const communeSlug = query.commune_slug as string | undefined;
    const departementSlug = query.departement_slug as string | undefined;

    try {
      const directus = getCmsClient();

      const filter: any = { status: { _eq: "published" } };
      if (communeSlug) {
        filter.commune_slug = { _eq: communeSlug };
      }
      if (departementSlug) {
        filter.departement_slug = { _eq: departementSlug };
      }

      const arrondissements = await directus.request(
        readItems("lei_arrondissements", {
          fields: [
            "id",
            "nom",
            "slug",
            "commune_slug",
            "departement_slug",
            "inscrits",
            "hommes",
            "femmes",
            "nb_pv",
            "nb_cv",
            "nb_villages_quartiers",
          ],
          filter,
          limit: -1,
          sort: ["-inscrits"],
        })
      );

      return { data: arrondissements };
    } catch (error: any) {
      throw createError(
        safeErrorMessage(
          error,
          "Erreur lors de la récupération des arrondissements LEI"
        )
      );
    }
  },
  {
    maxAge: 60 * 60,
    name: "lei-arrondissements",
    getKey: (event) => {
      const query = getQuery(event);
      return `lei-arrondissements-${query.commune_slug || "all"}-${query.departement_slug || "all"}`;
    },
  }
);
