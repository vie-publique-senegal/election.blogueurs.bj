import { readItems } from "@directus/sdk";

export default cachedHandler(
  async () => {
    try {
      const directus = getCmsClient();

      const elections = await directus.request(
        readItems("elections", {
          fields: [
            "id", "type", "year", "name", "description", "slug",
            "status", "election_date", "rounds", "registered_voters",
          ],
          filter: { status: { _neq: "archived" } },
          sort: ["-year"],
        })
      );

      return { data: elections };
    } catch (error: any) {
      throw createError({
        statusCode: error.errors?.[0]?.extensions?.code || 500,
        message: error.errors?.[0]?.message || "Une erreur est survenue lors de la récupération des élections",
      });
    }
  },
  {
    maxAge: 60 * 60,
    name: "elections",
    getKey: () => "elections-list",
  }
);
