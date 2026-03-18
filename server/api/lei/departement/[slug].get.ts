import { readItems } from "@directus/sdk";

/**
 * GET /api/lei/departement/[slug]
 * Retourne les détails d'un département par son slug
 */
export default cachedHandler(
  async (event) => {
    const slug = getRouterParam(event, "slug");

    if (!slug) {
      throw createError({
        statusCode: 400,
        message: "Le slug du département est requis",
      });
    }

    try {
      const directus = getCmsClient();

      const departements = await directus.request(
        readItems("lei_departements", {
          fields: ["*"],
          filter: {
            slug: { _eq: slug },
            status: { _eq: "published" },
          },
          limit: 1,
        })
      );

      if (!departements.length) {
        throw createError({
          statusCode: 404,
          message: `Département "${slug}" non trouvé`,
        });
      }

      return { data: departements[0] };
    } catch (error: any) {
      if (error.statusCode) throw error;
      throw createError(
        safeErrorMessage(
          error,
          "Erreur lors de la récupération du département"
        )
      );
    }
  },
  {
    maxAge: 60 * 60,
    name: "lei-departement-detail",
    getKey: (event) => `lei-departement-${getRouterParam(event, "slug")}`,
  }
);
