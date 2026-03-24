import { readItems } from "@directus/sdk";

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, "slug");
  if (!slug) {
    throw createError({ statusCode: 400, message: "Le slug de la page est requis" });
  }

  try {
    const directus = getCmsClient();

    const results = await directus.request(
      readItems("site_pages", {
        filter: {
          slug: { _eq: slug },
          status: { _eq: "published" },
        },
        fields: ["id", "slug", "title", "content", "seo_title", "seo_description", "date_updated"],
        limit: 1,
      })
    );

    const page = results[0];
    if (!page) {
      throw createError({ statusCode: 404, message: "Page introuvable" });
    }

    return { data: page };
  } catch (error: any) {
    if (error.statusCode) throw error;
    throw createError(safeErrorMessage(error, "Impossible de récupérer la page"));
  }
});
