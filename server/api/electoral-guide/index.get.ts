import { readItems } from "@directus/sdk";

export default cachedHandler(
  async () => {
    try {
      const directus = getCmsClient();

      const items = await directus.request(
        readItems("election_electoral_guide", {
          fields: [
            "id",
            "titre",
            "description",
            "type_election",
            "langue",
            "sort",
            "medias.id",
            "medias.type",
            "medias.filename_download",
            "medias.width",
            "medias.height",
          ],
          filter: { status: { _eq: "published" } },
          sort: ["sort", "titre"],
          limit: -1,
        })
      );

      return { data: items };
    } catch (error: any) {
      throw createError(
        safeErrorMessage(error, "Impossible de récupérer le guide électoral")
      );
    }
  },
  {
    maxAge: 300,
    staleMaxAge: -1,
    name: "electoral-guide",
    getKey: () => "electoral-guide-list",
  }
);
