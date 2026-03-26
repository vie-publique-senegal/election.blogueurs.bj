import { readItems } from "@directus/sdk";

/**
 * GET /api/sitemap/candidates
 * Génère les URLs dynamiques pour le sitemap :
 *   - /[electionSlug]/candidats/[listSlug]          ← page ticket/liste
 *   - /[electionSlug]/candidats/[listSlug]/[slug]   ← page candidat individuel
 */
export default cachedHandler(
  async () => {
    try {
      const directus = getCmsClient();

      const [lists, candidates] = await Promise.all([
        // Pages de liste (ticket)
        directus.request(
          readItems("election_electoral_lists", {
            fields: ["slug", "election.slug"] as any,
            filter: {
              status: { _eq: "published" },
              election: { status: { _neq: "archived" } },
            },
            limit: -1,
          })
        ),
        // Pages de candidats individuels
        directus.request(
          readItems("election_candidates", {
            fields: [
              "slug",
              "electoral_list.slug",
              "electoral_list.election.slug",
            ] as any,
            filter: {
              status: { _eq: "published" },
              electoral_list: {
                election: { status: { _neq: "archived" } },
              },
            },
            limit: -1,
          })
        ),
      ]);

      const urls: { loc: string }[] = [];

      for (const l of lists as any[]) {
        if (l.slug && l.election?.slug)
          urls.push({ loc: `/${l.election.slug}/candidats/${l.slug}` });
      }

      for (const c of candidates as any[]) {
        if (c.slug && c.electoral_list?.slug && c.electoral_list?.election?.slug)
          urls.push({
            loc: `/${c.electoral_list.election.slug}/candidats/${c.electoral_list.slug}/${c.slug}`,
          });
      }

      return urls;
    } catch {
      return [];
    }
  },
  {
    maxAge: 60,
    staleMaxAge: -1,
    name: "sitemap-candidates",
    getKey: () => "sitemap-candidates",
  }
);
