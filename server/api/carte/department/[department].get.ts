import { readItems } from "@directus/sdk";
import type { H3Event } from "h3";

/**
 * GET /api/carte/department/:department
 * Retourne les communes d'un département avec leurs données.
 * Query params: electionId (optionnel)
 */
export default cachedHandler(
  async (event: H3Event) => {
    const department = getRouterParam(event, "department");
    if (!department) {
      throw createError({
        statusCode: 400,
        message: "Le nom du département est requis",
      });
    }

    const query = getQuery(event);
    const electionId = query.electionId as string | undefined;

    try {
      const directus = getCmsClient();
      const decodedDept = decodeURIComponent(department);

      // Helper pour normaliser les noms (enlève accents et majuscules)
      const normalizeName = (name: string) => 
        name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();

      const upperDept = decodedDept.toUpperCase();
      const normDept = normalizeName(decodedDept);

      // 1. Essayer de récupérer les données détaillées depuis election_map_national
      // On couvre toutes les variantes possibles de nommage
      const filterNational: Record<string, any> = {
        _or: [
          { department: { _eq: decodedDept } },
          { department: { _eq: upperDept } },
          { department: { _eq: normDept } },
        ]
      };
      if (electionId) {
        filterNational.election = { _eq: electionId };
      }

      const nationalItems = await directus.request(
        readItems("election_map_national", {
          fields: [
            "id",
            "department",
            "municipality",
            "polling_place",
            "office_number",
            "voters",
            "region",
            "implantation",
          ],
          filter: filterNational,
          limit: -1,
        })
      ).catch(() => []);

      // 2. Récupérer les données de base depuis la collection "carte" (stats agrégées)
      const filterCarte: Record<string, any> = {
        _or: [
          { departement: { _eq: decodedDept } },
          { departement: { _eq: upperDept } },
          { departement: { _eq: normDept } },
        ]
      };
      if (electionId) {
        filterCarte.election = { _eq: electionId };
      }

      const carteItems = await directus.request(
        readItems("carte", {
          fields: [
            "id",
            "departement",
            "region",
            "municipality",
            "voters",
            "offices",
            "places",
            "population",
            "seat",
            "coalition_gagnante.id",
            "coalition_gagnante.name",
            "coalition_gagnante.acronym",
            "coalition_gagnante.color",
            "coalition_gagnante.voix",
            "coalition_gagnante.pourcentage",
            "participation_10h",
            "participation_12h",
            "participation_14h",
            "participation_17h",
          ],
          filter: filterCarte,
          limit: -1,
        })
      );

      // Agréger les données par commune
      // Si on a des données nationales, on les agrège. Sinon on utilise carteItems.
      let communes: any[] = [];
      
      if (nationalItems && (nationalItems as any[]).length > 0) {
        const communeMap = new Map<string, any>();
        
        for (const item of nationalItems as any[]) {
          const name = item.municipality || "Inconnue";
          if (!communeMap.has(name)) {
            communeMap.set(name, {
              municipality: name,
              voters: 0,
              offices: 0,
              places: new Set<string>(),
              population: 0,
              coalitionGagnante: null,
            });
          }
          const c = communeMap.get(name);
          c.voters += item.voters ?? 0;
          c.offices += 1;
          if (item.polling_place) c.places.add(item.polling_place);
        }
        
        communes = Array.from(communeMap.values()).map(c => ({
          ...c,
          places: c.places.size,
          // Enrichir avec population/coalition depuis carteItems si possible
          ...((carteItems as any[]).find(i => i.municipality === c.municipality) || {})
        }));
      } else {
        // Fallback sur carteItems
        communes = (carteItems as any[]).map((item) => ({
          id: item.id,
          municipality: item.municipality || "Non renseignée",
          voters: item.voters ?? 0,
          offices: item.offices ?? 0,
          places: item.places ?? 0,
          population: item.population ?? 0,
          seat: item.seat ?? 0,
          participation_10h: item.participation_10h ? parseFloat(item.participation_10h) : null,
          participation_12h: item.participation_12h ? parseFloat(item.participation_12h) : null,
          participation_14h: item.participation_14h ? parseFloat(item.participation_14h) : null,
          participation_17h: item.participation_17h ? parseFloat(item.participation_17h) : null,
          coalitionGagnante: item.coalition_gagnante || null,
        }));
      }

      // Statistiques agrégées du département
      const stats = {
        department: decodedDept,
        region: (carteItems as any[])[0]?.region || decodedDept,
        totalVoters: communes.reduce((s, c) => s + c.voters, 0),
        totalOffices: communes.reduce((s, c) => s + c.offices, 0),
        totalPlaces: communes.reduce((s, c) => s + c.places, 0),
        totalPopulation: communes.reduce((s, c) => s + c.population, 0),
        totalSeats: communes.reduce((s, c) => s + c.seat, 0),
        communesCount: new Set(communes.map((c) => c.municipality)).size,
      };

      return {
        data: {
          stats,
          communes,
          // On ajoute aussi les bureaux de vote pour la vue détaillée style vpsn
          pollingStations: nationalItems,
        },
      };
    } catch (error: any) {
      throw createError(
        safeErrorMessage(
          error,
          "Erreur lors de la récupération des données du département"
        )
      );
    }
  },
  {
    maxAge: 60 * 60,
    name: "carte-department-detail",
    getKey: (event: H3Event) => {
      const department = getRouterParam(event, "department");
      const query = getQuery(event);
      return `carte-department-${department}-${query.electionId || "all"}`;
    },
  }
);

