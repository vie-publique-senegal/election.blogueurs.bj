import { aggregate } from "@directus/sdk";

/**
 * Extrait le count d'un résultat aggregate Directus, en gérant les deux
 * formats possibles retournés par le SDK :
 *   - tableau directement : [{ count: { "*": "5" } }]
 *   - objet enveloppé    : { data: [{ count: { "*": "5" } }] }
 */
function parseCount(result: any): number {
  const item = Array.isArray(result) ? result[0] : result?.data?.[0];
  if (!item) return 0;
  const c = item.count;
  if (c == null) return 0;
  if (typeof c === "object") return Number(c["*"] ?? Object.values(c)[0] ?? 0);
  return Number(c);
}

export default cachedHandler(
  async () => {
    try {
      const directus = getCmsClient();

      const [newsResult, docsResult, candidatesResult] = await Promise.all([
        directus.request(
          aggregate("news", {
            aggregate: { count: "*" },
            query: { filter: { status: { _eq: "published" } } },
          })
        ),
        directus.request(
          aggregate("documents", {
            aggregate: { count: "*" },
            query: { filter: { status: { _eq: "published" } } },
          })
        ),
        // position === 1 : présidents uniquement (évite le doublon VP)
        // Filtre relationnel imbriqué retiré de aggregate (non supporté)
        directus.request(
          aggregate("election_candidates", {
            aggregate: { count: "*" },
            query: {
              filter: {
                status: { _eq: "published" },
                position: { _eq: 1 },
              },
            },
          })
        ),
      ]);

      return {
        news: parseCount(newsResult),
        documents: parseCount(docsResult),
        candidates: parseCount(candidatesResult),
      };
    } catch (error: any) {
      if (process.dev) {
        console.error("[stats] erreur:", error?.errors ?? error?.message ?? error);
      }
      return { news: 0, documents: 0, candidates: 0 };
    }
  },
  { maxAge: 60, staleMaxAge: -1, name: "stats", getKey: () => "homepage-stats" }
);
