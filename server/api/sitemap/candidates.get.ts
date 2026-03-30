import { readItems } from "@directus/sdk";
import { normalizeSitemapDate } from "~~/server/utils/sitemap";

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
            fields: ["slug", "date_updated", "election.slug"] as any,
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
              "date_updated",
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

      const urls: { loc: string; lastmod?: string }[] = [];

      for (const l of lists as any[]) {
        if (l.slug && l.election?.slug)
          urls.push({
            loc: `/${l.election.slug}/candidats/${l.slug}`,
            ...(normalizeSitemapDate(l.date_updated) ? { lastmod: normalizeSitemapDate(l.date_updated) } : {}),
          });
      }

      for (const c of candidates as any[]) {
        if (c.slug && c.electoral_list?.slug && c.electoral_list?.election?.slug)
          urls.push({
            loc: `/${c.electoral_list.election.slug}/candidats/${c.electoral_list.slug}/${c.slug}`,
            ...(normalizeSitemapDate(c.date_updated) ? { lastmod: normalizeSitemapDate(c.date_updated) } : {}),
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
