import { readItems, aggregate } from "@directus/sdk";

const ALLOWED_DOC_SORTS = ["-publish_date", "publish_date", "title", "-title"];

export default cachedHandler(
  async (event) => {
    const query = getQuery(event);
    const limit = parseInt(query.limit as string) || 12;
    const page = parseInt(query.page as string) || 1;
    const offset = (page - 1) * limit;
    const searchValue = ((query.search as string) || "").trim();
    const sort = ALLOWED_DOC_SORTS.includes(query.sortBy as string)
      ? (query.sortBy as string)
      : "-publish_date";
    const typeFilter = ((query.type as string) || "").trim();
    const featuredFilter = ((query.featured as string) || "").trim();
    const excludeIdsQuery = query.exclude ? String(query.exclude).split(',') : [];

    try {
      const directus = getCmsClient();

      // Get document IDs linked to archived elections via the junction table
      const archivedJunctions = await directus.request(
        readItems("elections_documents", {
          fields: ["documents_id"],
          filter: {
            elections_id: {
              status: { _eq: "archived" },
            },
          },
          limit: -1,
        })
      );
      const excludedDocIds = [
        ...new Set([
          ...archivedJunctions
            .map((j: any) => j.documents_id)
            .filter(Boolean),
          ...excludeIdsQuery
        ]),
      ];

      const filter: any = { status: { _eq: "published" } };
      if (excludedDocIds.length > 0) {
        filter.id = { _nin: excludedDocIds };
      }
      if (typeFilter) {
        filter.type = { _eq: typeFilter };
      }
      if (featuredFilter === "true") {
        filter.featured = { _eq: true };
      }

      const [docsData, countData] = await Promise.all([
        directus.request(
          readItems("documents", {
            fields: ["id", "title", "slug", "publish_date", "file", "description", "type", "cover_image"],
            filter,
            limit,
            offset,
            sort: [sort],
            ...(searchValue ? { search: searchValue } : {}),
          })
        ),
        directus.request(
          aggregate("documents", {
            aggregate: { count: "*" },
            query: {
              filter,
              ...(searchValue ? { search: searchValue } : {}),
            },
          })
        )
      ]);

      const totalCount = Number(countData[0]?.count) || 0;

      return { data: docsData, total: totalCount };
    } catch (error: any) {
      throw createError(
        safeErrorMessage(error, "Une erreur est survenue lors de la récupération des documents")
      );
    }
  },
  {
    maxAge: 60,
    staleMaxAge: -1,
    name: "documents",
    getKey: (event) => `documents-${JSON.stringify(getQuery(event))}`,
  }
);
