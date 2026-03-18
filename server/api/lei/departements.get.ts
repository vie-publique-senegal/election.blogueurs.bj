import { readItems } from "@directus/sdk";

/**
 * GET /api/lei/departements
 * Retourne la liste des 12 départements avec statistiques LEI 2026
 */
export default cachedHandler(
  async () => {
    try {
      const directus = getCmsClient();

      const departements = await directus.request(
        readItems("lei_departements", {
          fields: [
            "id",
            "nom",
            "slug",
            "inscrits",
            "hommes",
            "femmes",
            "nb_pv",
            "nb_cv",
            "nb_commune",
            "nb_arrondissement",
            "nb_villages_quartiers",
          ],
          filter: { status: { _eq: "published" } },
          limit: -1,
          sort: ["nom"],
        })
      );

      return { data: departements };
    } catch (error: any) {
      throw createError(
        safeErrorMessage(
          error,
          "Erreur lors de la récupération des départements LEI"
        )
      );
    }
  },
  {
    maxAge: 60 * 60, // 1 heure
    name: "lei-departements",
    getKey: () => "lei-departements",
  }
);
