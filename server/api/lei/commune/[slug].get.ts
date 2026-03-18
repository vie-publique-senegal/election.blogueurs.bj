import { readItems } from "@directus/sdk";

/**
 * GET /api/lei/commune/[slug]
 * Retourne les détails d'une commune par son slug
 */
export default cachedHandler(
  async (event) => {
    const slug = getRouterParam(event, "slug");

    if (!slug) {
      throw createError({
        statusCode: 400,
        message: "Le slug de la commune est requis",
      });
    }

    try {
      const directus = getCmsClient();

      const communes = await directus.request(
        readItems("lei_communes", {
          fields: ["*"],
          filter: {
            slug: { _eq: slug },
            status: { _eq: "published" },
          },
          limit: 1,
        })
      );

      if (!communes.length) {
        throw createError({
          statusCode: 404,
          message: `Commune "${slug}" non trouvée`,
        });
      }

      return { data: communes[0] };
    } catch (error: any) {
      if (error.statusCode) throw error;
      throw createError(
        safeErrorMessage(
          error,
          "Erreur lors de la récupération de la commune"
        )
      );
    }
  },
  {
    maxAge: 60 * 60,
    name: "lei-commune-detail",
    getKey: (event) => `lei-commune-${getRouterParam(event, "slug")}`,
  }
);
