import { readItems } from "@directus/sdk";

/**
 * GET /api/lei/communes
 * Retourne la liste des 77 communes avec statistiques LEI 2026
 * Query params:
 *   - departement_slug (optionnel): filtre par département
 */
export default cachedHandler(
  async (event) => {
    const query = getQuery(event);
    const departementSlug = query.departement_slug as string | undefined;

    try {
      const directus = getCmsClient();

      const filter: any = { status: { _eq: "published" } };
      if (departementSlug) {
        filter.departement_slug = { _eq: departementSlug };
      }

      const communes = await directus.request(
        readItems("lei_communes", {
          fields: [
            "id",
            "nom",
            "slug",
            "departement_slug",
            "circonscription_lei",
            "circonscription_lei.id",
            "circonscription_lei.name",
            "circonscription_lei.slug",
            "circonscription_lei.type",
            "circonscription_lei.nationale_type",
            "circonscription_lei.seats",
            "inscrits",
            "hommes",
            "femmes",
            "nb_pv",
            "nb_cv",
            "nb_arrondissement",
            "nb_villages_quartiers",
          ],
          filter,
          limit: -1,
          sort: ["nom"],
        })
      );

      return { data: communes };
    } catch (error: any) {
      throw createError(
        safeErrorMessage(
          error,
          "Erreur lors de la récupération des communes LEI"
        )
      );
    }
  },
  {
    maxAge: 60 * 60,
    name: "lei-communes",
    getKey: (event) => {
      const query = getQuery(event);
      return `lei-communes-${query.departement_slug || "all"}`;
    },
  }
);
