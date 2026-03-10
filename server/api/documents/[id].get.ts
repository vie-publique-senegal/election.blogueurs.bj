import { readItems } from "@directus/sdk";

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, "id");
  if (!slug) {
    throw createError({
      statusCode: 400,
      message: "L'identifiant du document est requis",
    });
  }

  try {
    const directus = getCmsClient();

    const results = await directus.request(
      readItems("documents", {
        filter: {
          slug: { _eq: slug },
          status: { _eq: "published" },
        },
        fields: [
          "id",
          "title",
          "slug",
          "publish_date",
          "file",
          "description",
          "type",
          "cover_image",
          "content_html",
          "content_markdown",
          "tags",
        ],
        limit: 1,
      })
    );

    const documentItem = results[0];
    if (!documentItem) {
      throw createError({
        statusCode: 404,
        message: "Document introuvable",
      });
    }

    return {
      data: documentItem,
    };
  } catch (error: any) {
    if (error.statusCode) throw error;
    throw createError({
      statusCode: error.errors?.[0]?.extensions?.code || 500,
      message: error.errors?.[0]?.message || "Impossible de récupérer le document",
    });
  }
});
