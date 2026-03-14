import { readItems } from "@directus/sdk";
import type { H3Event } from "h3";

export default cachedHandler(
  async (event: H3Event) => {
    const query = getQuery(event);
    const electionId = query.electionId as string | undefined;

    try {
      const directus = getCmsClient();

      const filter: Record<string, any> = {};
      if (electionId) {
        filter.election = { _eq: electionId };
      }

      // 1. Récupérer les données détaillées pour les stats réelles
      const nationalItems = await directus.request(
        readItems("election_map_national", {
          fields: ["department", "municipality", "voters", "office_number"],
          filter: electionId ? { election: { _eq: electionId } } : {},
          limit: -1,
        })
      ).catch(() => []);

      // 2. Récupérer les données de base (géométries et coalitions)
      const carteItems = await directus.request(
        readItems("carte", {
          fields: [
            "id",
            "departement",
            "region",
            "voters",
            "offices",
            "places",
            "population",
            "municipality",
            "seat",
            "coalition_gagnante.name",
            "coalition_gagnante.acronym",
            "coalition_gagnante.color",
            "Position",
            "status",
            "election",
          ],
          filter: electionId ? { election: { _eq: electionId } } : {},
          limit: -1,
        })
      );

      // Helper pour normaliser les noms (enlève accents et majuscules)
      const normalizeName = (name: string) => 
        name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();

      // Agréger par département
      const featureMap = new Map<string, any>();

      // Stats par département (calculées depuis election_map_national)
      const statsMap = new Map<string, { voters: number; offices: number; communes: Set<string> }>();
      for (const n of nationalItems as any[]) {
        const dKey = normalizeName(n.department || "");
        if (!dKey) continue;
        if (!statsMap.has(dKey)) {
          statsMap.set(dKey, { voters: 0, offices: 0, communes: new Set() });
        }
        const s = statsMap.get(dKey)!;
        s.voters += n.voters ?? 0;
        s.offices += 1;
        if (n.municipality) s.communes.add(n.municipality);
      }

      for (const item of carteItems as any[]) {
        const dept = item.departement;
        if (!dept || !item.Position?.coordinates?.length) continue;
        const deptKey = normalizeName(dept);

        if (!featureMap.has(deptKey)) {
          const stats = statsMap.get(deptKey);
          
          featureMap.set(deptKey, {
            type: "Feature",
            geometry: item.Position,
            properties: {
              id: item.id,
              departement: dept,
              region: item.region || dept,
              voters: stats ? stats.voters : (item.voters ?? 0),
              offices: stats ? stats.offices : (item.offices ?? 0),
              places: item.places,
              population: item.population,
              municipality: item.municipality,
              seat: item.seat,
              communesCount: stats ? stats.communes.size : (item.municipality ? 1 : 0),
              coalition_gagnante: item.coalition_gagnante,
              election: item.election,
              status: item.status,
            }
          });
        }
      }

      const features = Array.from(featureMap.values());

      return {
        type: "FeatureCollection",
        features,
      };
    } catch (error: any) {
      throw createError(
        safeErrorMessage(
          error,
          "Erreur lors de la récupération des données cartographiques"
        )
      );
    }
  },
  {
    maxAge: 60 * 5,
    staleMaxAge: -1,
    name: "carte",
    getKey: (event: H3Event) => {
      const query = getQuery(event);
      return `carte-${query.electionId || "all"}`;
    },
  }
);
