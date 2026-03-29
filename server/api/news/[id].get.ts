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

    const isNumeric = /^\d+$/.test(slug);
    const filterConditions: any[] = [{ status: { _eq: "published" } }];

    if (isNumeric) {
      filterConditions.push({
        _or: [
          { slug: { _eq: slug } },
          { id: { _eq: Number(slug) } }
        ]
      });
    } else {
      filterConditions.push({ slug: { _eq: slug } });
    }

    const results = await directus.request(
      readItems("news", {
        filter: {
          _and: filterConditions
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
    throw createError(
      safeErrorMessage(error, "Impossible de récupérer l'actualité")
    );
  }
});
