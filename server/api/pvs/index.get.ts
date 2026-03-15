import { readItems } from "@directus/sdk";

const ALLOWED_SORTS = ["-publish_date", "publish_date", "title", "-title"];

export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const limit = parseInt(query.limit as string) || 12;
  const page = parseInt(query.page as string) || 1;
  const offset = (page - 1) * limit;
  const searchValue = ((query.search as string) || "").trim();
  const electionId = query.election_id as string | undefined;
  const sort = ALLOWED_SORTS.includes(query.sortBy as string)
    ? (query.sortBy as string)
    : "-publish_date";

  try {
    const directus = getCmsClient();

    const filter: any = {
      _and: [
        { status: { _eq: "published" } },
        { type: { _eq: "pv" } },
      ],
    };

    // Filtrer par élection si demandé (via junction elections_documents)
    if (electionId) {
      const junctions = await directus.request(
        readItems("elections_documents", {
          fields: ["documents_id"],
          filter: { elections_id: { _eq: Number(electionId) || electionId } },
          limit: -1,
        })
      );
      const docIds = junctions.map((j: any) => j.documents_id).filter(Boolean);
      if (docIds.length === 0) {
        return { data: [], total: 0 };
      }
      filter._and.push({ id: { _in: docIds } });
    }

    const data = await directus.request(
      readItems("documents", {
        fields: ["id", "title", "slug", "publish_date", "file.id", "file.type", "file.filename_download", "description", "type", "cover_image"],
        filter,
        limit,
        offset,
        sort: [sort],
        ...(searchValue ? { search: searchValue } : {}),
      })
    );

    return { data, total: data.length + offset };
  } catch (error: any) {
    throw createError(
      safeErrorMessage(error, "Impossible de récupérer les PVs")
    );
  }
});
