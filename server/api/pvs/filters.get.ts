import { readItems } from "@directus/sdk";

/**
 * GET /api/pvs/filters
 * Retourne les valeurs distinctes présentes dans les PVs publiés :
 * - departments: string[]
 * - municipalitiesByDept: Record<string, string[]>
 * - tours: string[]
 */
export default cachedHandler(
  async () => {
    try {
      const directus = getCmsClient();

      const items = await directus.request(
        readItems("election_pvs", {
          fields: ["department", "municipality", "tour"],
          filter: { status: { _eq: "published" } },
          limit: -1,
        })
      );

      const pvs = items as { department: string; municipality: string; tour: string }[];

      const departmentsSet = new Set<string>();
      const municipalitiesByDept: Record<string, Set<string>> = {};
      const toursSet = new Set<string>();

      for (const pv of pvs) {
        if (pv.department) {
          departmentsSet.add(pv.department);
          if (!municipalitiesByDept[pv.department]) {
            municipalitiesByDept[pv.department] = new Set();
          }
          if (pv.municipality) {
            municipalitiesByDept[pv.department].add(pv.municipality);
          }
        }
        if (pv.tour) toursSet.add(pv.tour);
      }

      const departments = [...departmentsSet].sort((a, b) => a.localeCompare(b, "fr"));
      const tours = [...toursSet].sort();
      const municipalitiesMap: Record<string, string[]> = {};
      for (const [dept, muns] of Object.entries(municipalitiesByDept)) {
        municipalitiesMap[dept] = [...muns].sort((a, b) => a.localeCompare(b, "fr"));
      }

      return { data: { departments, tours, municipalitiesByDept: municipalitiesMap } };
    } catch {
      throw createError({ statusCode: 500, message: "Impossible de récupérer les filtres" });
    }
  },
  {
    maxAge: 60 * 5,
    name: "pvs-filters",
    getKey: () => "pvs-filters",
  }
);
