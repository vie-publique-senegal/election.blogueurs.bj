import { readItems } from "@directus/sdk";

/**
 * GET /api/lei/circonscriptions
 * Retourne la liste des circonscriptions électorales LEI
 */
export default cachedHandler(
  async () => {
    try {
      const directus = getCmsClient();

      const circonscriptions = await directus.request(
        readItems("lei_circonscriptions", {
          fields: ["id", "name", "slug", "type", "nationale_type", "seats", "region", "parent"],
          filter: { status: { _eq: "published" } },
          limit: -1,
          sort: ["name"],
        })
      );

      return { data: circonscriptions };
    } catch (error: any) {
      throw createError(
        safeErrorMessage(
          error,
          "Erreur lors de la récupération des circonscriptions LEI"
        )
      );
    }
  },
  {
    maxAge: 60 * 60,
    name: "lei-circonscriptions",
    getKey: () => "lei-circonscriptions",
  }
);