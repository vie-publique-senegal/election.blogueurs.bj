import { readItems } from "@directus/sdk";

/**
 * GET /api/pvs/departments
 * Retourne la liste des départements distincts depuis election_map_national,
 * filtrée sur l'élection active (pv_upload_active = true).
 */
export default cachedHandler(
  async () => {
    try {
      const directus = getCmsClient();

      // Récupérer l'élection active
      const elections = await directus.request(
        readItems("elections", {
          fields: ["id"],
          filter: { pv_upload_active: { _eq: true } },
          limit: 1,
        })
      );
      const activeElection = (elections as any[])[0];

      if (!activeElection) {
        return { data: [] };
      }

      const items = await directus.request(
        readItems("election_map_national", {
          fields: ["department"],
          filter: { election: { _eq: activeElection.id } },
          limit: -1,
        })
      );

      const departments = [
        ...new Set((items as any[]).map((i) => i.department).filter(Boolean)),
      ].sort((a, b) => a.localeCompare(b, "fr"));

      return { data: departments };
    } catch {
      throw createError({ statusCode: 500, message: "Impossible de récupérer les départements" });
    }
  },
  {
    maxAge: 60 * 30,
    name: "pvs-departments",
    getKey: () => "pvs-departments",
  }
);
