import { readItems } from "@directus/sdk";

/**
 * GET /api/incidents/departments
 * Retourne la liste des départements avec leur ID depuis lei_departements
 */
export default defineEventHandler(async () => {
  try {
    const directus = getCmsClient();

    const departments = await directus.request(
      readItems("lei_departements", {
        fields: ["id", "nom"],
        filter: { status: { _eq: "published" } },
        sort: ["nom"],
        limit: -1,
      })
    );

    return { data: departments };
  } catch (error: any) {
    console.error("[incidents/departments] Erreur:", error);
    throw createError({
      statusCode: 500,
      message: "Impossible de récupérer les départements",
    });
  }
});
