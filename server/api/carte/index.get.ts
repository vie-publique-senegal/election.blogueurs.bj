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

      const items = await directus.request(
        readItems("carte", {
          fields: [
            "id",
            "election",
            "constituencie",
            "coalition_gagnante.id",
            "coalition_gagnante.name",
            "coalition_gagnante.acronym",
            "coalition_gagnante.color",
            "coalition_gagnante.voix",
            "coalition_gagnante.pourcentage",
            "winning_list",
            "voters",
            "departement",
            "region",
            "seat",
            "offices",
            "places",
            "population",
            "municipality",
            "participation_10h",
            "participation_12h",
            "participation_14h",
            "participation_17h",
            "Position",
            "status",
          ],
          filter,
          limit: -1,
        })
      );

      // Convertir en GeoJSON FeatureCollection pour Leaflet
      const features = items
        .filter((item: any) => item.Position?.coordinates?.length)
        .map((item: any) => ({
          type: "Feature" as const,
          properties: {
            id: item.id,
            departement: item.departement,
            region: item.region,
            voters: item.voters,
            seat: item.seat,
            offices: item.offices,
            places: item.places,
            population: item.population,
            municipality: item.municipality,
            participation_10h: item.participation_10h ? parseFloat(item.participation_10h) : null,
            participation_12h: item.participation_12h ? parseFloat(item.participation_12h) : null,
            participation_14h: item.participation_14h ? parseFloat(item.participation_14h) : null,
            participation_17h: item.participation_17h ? parseFloat(item.participation_17h) : null,
            coalition_gagnante: item.coalition_gagnante,
            election: item.election,
            status: item.status,
          },
          geometry: item.Position,
        }));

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
    maxAge: 60 * 60,
    name: "carte",
    getKey: (event: H3Event) => {
      const query = getQuery(event);
      return `carte-${query.electionId || "all"}`;
    },
  }
);
