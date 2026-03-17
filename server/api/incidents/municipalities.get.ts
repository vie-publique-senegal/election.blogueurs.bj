import { readItems } from "@directus/sdk";

/**
 * GET /api/incidents/municipalities?departmentId=X
 * Retourne la liste des communes avec leur ID pour un département donné
 */
export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const departmentId = parseInt(query.departmentId as string);

  if (!departmentId || isNaN(departmentId)) {
    throw createError({
      statusCode: 400,
      message: "departmentId requis",
    });
  }

  try {
    const directus = getCmsClient();

    const municipalities = await directus.request(
      readItems("lei_communes", {
        fields: ["id", "nom"],
        filter: {
          status: { _eq: "published" },
          departement: { _eq: departmentId },
        },
        sort: ["nom"],
        limit: -1,
      })
    );

    return { data: municipalities };
  } catch (error: any) {
    console.error("[incidents/municipalities] Erreur:", error);
    throw createError({
      statusCode: 500,
      message: "Impossible de récupérer les communes",
    });
  }
});
