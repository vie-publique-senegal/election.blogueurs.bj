import { readItems } from "@directus/sdk";

/**
 * GET /api/pvs/municipalities?department=xxx
 * Retourne les communes d'un département depuis election_map_national.
 */
export default cachedHandler(
  async (event) => {
    const query = getQuery(event);
    const department = (query.department as string || "").trim();

    if (!department) {
      return { data: [] };
    }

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
          fields: ["municipality"],
          filter: {
            election: { _eq: activeElection.id },
            department: { _eq: department },
          },
          limit: -1,
        })
      );

      const municipalities = [
        ...new Set((items as any[]).map((i) => i.municipality).filter(Boolean)),
      ].sort((a, b) => a.localeCompare(b, "fr"));

      return { data: municipalities };
    } catch {
      throw createError({ statusCode: 500, message: "Impossible de récupérer les communes" });
    }
  },
  {
    maxAge: 60 * 30,
    name: "pvs-municipalities",
    getKey: (event) => {
      const query = getQuery(event);
      return `pvs-municipalities-${query.department || "all"}`;
    },
  }
);
