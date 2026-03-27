import { readItems, aggregate } from "@directus/sdk";

const ALLOWED_NEWS_SORTS = ["-date_published", "date_published", "title", "-title"];

export default cachedHandler(
  async (event) => {
    const query = getQuery(event);
    const limit = parseInt(query.limit as string) || 12;
    const page = parseInt(query.page as string) || 1;
    const offset = (page - 1) * limit;
    const searchValue = ((query.search as string) || "").trim();
    const featuredFilter = ((query.featured as string) || "").trim();
    const categoryFilter = ((query.category as string) || "").trim();
    const excludeIds = query.exclude ? String(query.exclude).split(',') : [];
    const sort = ALLOWED_NEWS_SORTS.includes(query.sortBy as string)
      ? (query.sortBy as string)
      : "-date_published";

    try {
      const directus = getCmsClient();
      const filter: any = { status: { _eq: "published" } };
      if (featuredFilter === "true") {
        filter.featured = { _eq: true };
      }
      if (categoryFilter) {
        filter.category = { slug: { _eq: categoryFilter } };
      }
      if (excludeIds.length > 0) {
        filter.id = { _nin: excludeIds };
      }

      const [newsData, countData] = await Promise.all([
        directus.request(
          readItems("news", {
            fields: [
              "id", "title", "slug", "date_published",
              "cover_image", "tags", "featured",
              "category.name", "category.slug",
            ],
            filter,
            limit,
            offset,
            sort: [sort],
            ...(searchValue ? { search: searchValue } : {}),
          })
        ),
        directus.request(
          aggregate("news", {
            aggregate: { count: "*" },
            query: {
              filter,
              ...(searchValue ? { search: searchValue } : {}),
            },
          })
        )
      ]);

      const totalCount = Number(countData[0]?.count) || 0;

      return { data: newsData, total: totalCount };
    } catch (error: any) {
      throw createError(
        safeErrorMessage(error, "Une erreur est survenue lors de la récupération des actualités")
      );
    }
  },
  {
    maxAge: 60,
    staleMaxAge: -1,
    name: "news",
    getKey: (event) => `news-${JSON.stringify(getQuery(event))}`,
  }
);
