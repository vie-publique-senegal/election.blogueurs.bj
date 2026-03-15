import { readItems } from "@directus/sdk";

export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const limit = parseInt(query.limit as string) || 12;
  const page = parseInt(query.page as string) || 1;
  const offset = (page - 1) * limit;
  const department = (query.department as string || "").trim();
  const municipality = (query.municipality as string || "").trim();
  const tour = (query.tour as string || "").trim();

  try {
    const directus = getCmsClient();

    const filter: any = { _and: [{ status: { _eq: "published" } }] };

    if (department) filter._and.push({ department: { _eq: department } });
    if (municipality) filter._and.push({ municipality: { _eq: municipality } });
    if (tour) filter._and.push({ tour: { _eq: tour } });

    const [data, countItems] = await Promise.all([
      directus.request(
        readItems("election_pvs", {
          fields: [
            "id",
            "date_created",
            "tour",
            "department",
            "municipality",
            "bureau",
            "image.id",
            "election.id",
            "election.name",
            "election.year",
          ],
          filter,
          limit,
          offset,
          sort: ["-date_created"],
        })
      ),
      directus.request(
        readItems("election_pvs", {
          fields: ["id"],
          filter,
          limit: -1,
        })
      ),
    ]);

    const total = (countItems as any[]).length;

    return { data, total };
  } catch (error: any) {
    throw createError(safeErrorMessage(error, "Impossible de récupérer les PVs"));
  }
});
