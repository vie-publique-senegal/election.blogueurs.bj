import { readItems } from "@directus/sdk";

/**
 * GET /api/pvs/departments
 * Retourne la liste des départements depuis lei_departements.
 */
export default cachedHandler(
  async () => {
    try {
      const directus = getCmsClient();

      const items = await directus.request(
        readItems("lei_departements", {
          fields: ["id", "nom"],
          filter: { status: { _eq: "published" } },
          sort: ["nom"],
          limit: -1,
        })
      );

      return { data: (items as any[]).map((d) => ({ id: d.id, nom: d.nom })) };
    } catch {
      throw createError({ statusCode: 500, message: "Impossible de récupérer les départements" });
    }
  },
  {
    maxAge: 60 * 60 * 24,
    name: "pvs-departments",
    getKey: () => "pvs-departments",
  }
);
