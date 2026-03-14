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
      throw createError(
        safeErrorMessage(error, "Une erreur est survenue lors de la récupération des élections")
      );
    }
  },
  {
    maxAge: 60,
    staleMaxAge: -1,
    name: "elections",
    getKey: () => "elections-list",
  }
);
