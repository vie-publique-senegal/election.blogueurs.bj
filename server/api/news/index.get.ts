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

      const newsData = await directus.request(
        readItems("news", {
          fields: [
            "id",
            "title",
            "slug",
            "date_published",
            "cover_image",
            "tags",
            "featured",
            "category.name",
            "category.slug",
          ],
          filter,
          limit,
          offset,
          sort: ["-date_published"],
        })
      );

      return {
        data: newsData,
      };
    } catch (error: any) {
      throw createError({
        statusCode: error.errors?.[0]?.extensions?.code || 500,
        message: error.errors?.[0]?.message || "Une erreur est survenue lors de la récupération des actualités",
      });
    }
  },
  {
    maxAge: 60 * 5, // 5 minutes
    name: "news",
    getKey: (event) => {
      const query = getQuery(event);
      return `news-${JSON.stringify(query)}`;
    },
  }
);
