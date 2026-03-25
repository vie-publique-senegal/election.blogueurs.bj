import { readItems } from "@directus/sdk";

/**
 * GET /api/pvs/municipalities?departmentId=1
 * Retourne les communes d'un département depuis lei_communes.
 */
export default cachedHandler(
  async (event) => {
    const query = getQuery(event);
    const departmentId = parseInt((query.departmentId as string) || "");

    if (!departmentId || isNaN(departmentId)) {
      return { data: [] };
    }

    try {
      const directus = getCmsClient();

      const items = await directus.request(
        readItems("lei_communes", {
          fields: ["id", "nom"],
          filter: {
            status: { _eq: "published" },
            departement: { _eq: departmentId },
          },
          sort: ["nom"],
          limit: -1,
        })
      );

      return { data: (items as any[]).map((m) => ({ id: m.id, nom: m.nom })) };
    } catch {
      throw createError({ statusCode: 500, message: "Impossible de récupérer les communes" });
    }
  },
  {
    maxAge: 60 * 60 * 24,
    name: "pvs-municipalities",
    getKey: (event) => {
      const query = getQuery(event);
      return `pvs-municipalities-${query.departmentId || "all"}`;
    },
  }
);
