import { readItems } from "@directus/sdk";

export default cachedHandler(
  async (event) => {
    const query = getQuery(event);
    const limit = parseInt(query.limit as string) || 9;
    const page = parseInt(query.page as string) || 1;
    const offset = (page - 1) * limit;

    try {
      const directus = getCmsClient();

      const filter: any = {
        status: { _eq: "published" },
      };

      const documentsData = await directus.request(
        readItems("documents", {
          fields: [
            "id",
            "title",
            "slug",
            "publish_date",
            "file",
            "description",
            "type",
            "cover_image"
          ],
          filter,
          limit,
          offset,
          sort: ["-publish_date"],
        })
      );

      return {
        data: documentsData,
      };
    } catch (error: any) {
      throw createError({
        statusCode: error.errors?.[0]?.extensions?.code || 500,
        message: error.errors?.[0]?.message || "Une erreur est survenue lors de la récupération des documents",
      });
    }
  },
  {
    maxAge: 60 * 60, // 1 hour
    name: "documents",
    getKey: (event) => {
      const query = getQuery(event);
      return `documents-${JSON.stringify(query)}`;
    },
  }
);
