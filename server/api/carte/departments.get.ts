import { readItems } from "@directus/sdk";
import type { H3Event } from "h3";

/**
 * GET /api/carte/departments
 * Retourne la liste des départements avec statistiques agrégées.
 * Query params: electionId (optionnel)
 */
export default cachedHandler(
  async (event: H3Event) => {
    const query = getQuery(event);
    const electionId = query.electionId as string | undefined;

    try {
      const directus = getCmsClient();

      // Helper pour normaliser les noms (enlève accents et majuscules)
      const normalizeName = (name: string) => 
        name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();

      // 1. Récupérer les données détaillées pour les stats réelles
      const nationalItems = await directus.request(
        readItems("election_map_national", {
          fields: ["department", "municipality", "voters", "office_number"],
          filter: electionId ? { election: { _eq: electionId } } : {},
          limit: -1,
        })
      ).catch(() => []);

      // 2. Récupérer la collection carte pour les coalitions et le fallback
      const carteItems = await directus.request(
        readItems("carte", {
          fields: [
            "departement",
            "region",
            "voters",
            "offices",
            "population",
            "municipality",
            "seat",
            "coalition_gagnante.name",
            "coalition_gagnante.acronym",
            "coalition_gagnante.color",
          ],
          filter: electionId ? { election: { _eq: electionId } } : {},
          limit: -1,
        })
      );

      const deptMap = new Map<string, any>();

      // Agréger d'abord depuis election_map_national (Source de vérité)
      for (const item of nationalItems as any[]) {
        const dept = item.department;
        if (!dept) continue;
        const deptKey = normalizeName(dept);

        if (!deptMap.has(deptKey)) {
          deptMap.set(deptKey, {
            department: dept, // On garde le nom original pour l'affichage
            totalVoters: 0,
            totalOffices: 0,
            communes: new Set<string>(),
            region: dept,
            totalPopulation: 0,
            totalSeats: 0,
            coalitionGagnante: null,
            fromNational: true
          });
        }

        const entry = deptMap.get(deptKey)!;
        entry.totalVoters += item.voters ?? 0;
        entry.totalOffices += 1; 
        if (item.municipality) entry.communes.add(item.municipality);
      }

      // Compléter/Fallback avec la collection carte
      for (const item of carteItems as any[]) {
        const dept = item.departement;
        if (!dept) continue;
        const deptKey = normalizeName(dept);

        if (!deptMap.has(deptKey)) {
          deptMap.set(deptKey, {
            department: dept,
            totalVoters: 0,
            totalOffices: 0,
            communes: new Set<string>(),
            region: item.region || dept,
            totalPopulation: 0,
            totalSeats: 0,
            coalitionGagnante: item.coalition_gagnante || null,
            fromNational: false
          });
        }

        const entry = deptMap.get(deptKey)!;
        
        // On ne met à jour les stats (voters/offices) que si on n'a rien eu de national
        if (!entry.fromNational) {
          entry.totalVoters += item.voters ?? 0;
          entry.totalOffices += item.offices ?? 0;
          if (item.municipality) entry.communes.add(item.municipality);
        }

        // On récupère toujours la population, sièges et coalition depuis carte
        entry.totalPopulation += item.population ?? 0;
        entry.totalSeats += item.seat ?? 0;
        if (item.coalition_gagnante && !entry.coalitionGagnante) {
          entry.coalitionGagnante = item.coalition_gagnante;
        }
      }

      const departments = Array.from(deptMap.values())
        .map((d) => ({
          department: d.department,
          region: d.region,
          totalVoters: d.totalVoters,
          totalOffices: d.totalOffices,
          totalPopulation: d.totalPopulation,
          totalSeats: d.totalSeats,
          communesCount: d.communes.size || (d.totalOffices > 0 ? 1 : 0),
          coalitionGagnante: d.coalitionGagnante,
        }))
        .sort((a, b) => a.department.localeCompare(b.department, "fr"));

      return { data: departments };
    } catch (error: any) {
      throw createError(
        safeErrorMessage(
          error,
          "Erreur lors de la récupération des départements"
        )
      );
    }
  },
  {
    maxAge: 60 * 60,
    name: "carte-departments",
    getKey: (event: H3Event) => {
      const query = getQuery(event);
      return `carte-departments-${query.electionId || "all"}`;
    },
  }
);
