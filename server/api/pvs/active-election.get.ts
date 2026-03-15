import { readItems } from "@directus/sdk";

/**
 * GET /api/pvs/active-election
 * Retourne l'élection active (pv_upload_active = true), ou null si feature désactivé.
 */
export default defineEventHandler(async () => {
  try {
    const directus = getCmsClient();

    const elections = await directus.request(
      readItems("elections", {
        fields: ["id", "name", "year"],
        filter: { pv_upload_active: { _eq: true } },
        limit: 1,
      })
    );

    const election = (elections as any[])[0] ?? null;
    return { data: election };
  } catch {
    throw createError({ statusCode: 500, message: "Impossible de vérifier l'élection active" });
  }
});
