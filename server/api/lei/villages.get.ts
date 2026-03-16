import { readItems } from "@directus/sdk";

/**
 * GET /api/lei/villages
 * Retourne la liste des villages/quartiers avec statistiques LEI 2026
 * Query params:
 *   - arrondissement_slug (requis): slug de l'arrondissement
 *   - commune_slug (requis): slug de la commune
 */
export default cachedHandler(
  async (event) => {
    const query = getQuery(event);
    const arrondissementSlug = query.arrondissement_slug as string | undefined;
    const communeSlug = query.commune_slug as string | undefined;

    if (!arrondissementSlug || !communeSlug) {
      throw createError({
        statusCode: 400,
        message: "Les paramètres arrondissement_slug et commune_slug sont requis",
      });
    }

    try {
      const directus = getCmsClient();

      const villages = await directus.request(
        readItems("lei_villages_quartiers", {
          fields: [
            "id",
            "nom",
            "slug",
            "arrondissement_slug",
            "commune_slug",
            "departement_slug",
            "inscrits",
            "hommes",
            "femmes",
            "nb_pv",
            "nb_cv",
          ],
          filter: {
            status: { _eq: "published" },
            arrondissement_slug: { _eq: arrondissementSlug },
            commune_slug: { _eq: communeSlug },
          },
          limit: -1,
          sort: ["-inscrits"],
        })
      );

      return { data: villages };
    } catch (error: any) {
      throw createError(
        safeErrorMessage(
          error,
          "Erreur lors de la récupération des villages/quartiers LEI"
        )
      );
    }
  },
  {
    maxAge: 60 * 60,
    name: "lei-villages",
    getKey: (event) => {
      const query = getQuery(event);
      return `lei-villages-${query.commune_slug}-${query.arrondissement_slug}`;
    },
  }
);
