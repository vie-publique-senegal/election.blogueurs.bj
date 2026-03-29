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
      readItems("documents", {
        filter: {
          _and: filterConditions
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
    throw createError(
      safeErrorMessage(error, "Impossible de récupérer le document")
    );
  }
});
