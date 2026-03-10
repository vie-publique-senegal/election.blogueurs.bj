import { readItems } from "@directus/sdk";

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, "id");
  if (!slug) {
    throw createError({
      statusCode: 400,
      message: "L'identifiant de l'actualité est requis",
    });
  }

  try {
    const directus = getCmsClient();

    const results = await directus.request(
      readItems("news", {
        filter: {
          slug: { _eq: slug },
          status: { _eq: "published" },
        },
        fields: [
          "id",
          "title",
          "slug",
          "date_published",
          "cover_image",
          "content",
          "tags",
          "featured",
          "category.name",
          "category.slug",
        ],
        limit: 1,
      })
    );

    const newsItem = results[0];
    if (!newsItem) {
      throw createError({
        statusCode: 404,
        message: "Actualité introuvable",
      });
    }

    return {
      data: newsItem,
    };
  } catch (error: any) {
    if (error.statusCode) throw error;
    throw createError({
      statusCode: error.errors?.[0]?.extensions?.code || 500,
      message: error.errors?.[0]?.message || "Impossible de récupérer l'actualité",
    });
  }
});
