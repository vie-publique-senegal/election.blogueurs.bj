import { readItems } from "@directus/sdk";
import { getLatestSitemapDate, normalizeSitemapDate } from "~~/server/utils/sitemap";
/**
 * GET /api/sitemap/elections
 * Génère les URLs dynamiques pour le sitemap :
 *   - /elections/[slug]
 *   - /[slug]/candidats
 *   - /[slug]/carte-electorale/**  (index + pages dept/commune/circo)
 */
export default cachedHandler(
  async () => {
    try {
      const directus = getCmsClient();
      const urls: { loc: string; lastmod?: string }[] = [];

      const [elections, departements, communes, circonscriptions] = await Promise.all([
        directus.request(
          readItems("elections", {
            fields: ["slug", "date_updated", "date_created"],
            filter: { status: { _neq: "archived" } },
            limit: -1,
          })
        ),
        directus.request(
          readItems("lei_departements", {
            fields: ["slug", "date_updated", "date_created"],
            filter: { status: { _eq: "published" } },
            limit: -1,
          })
        ),
        directus.request(
          readItems("lei_communes", {
            fields: ["slug", "date_updated", "date_created"],
            filter: { status: { _eq: "published" } },
            limit: -1,
          })
        ),
        directus.request(
          readItems("lei_circonscriptions", {
            fields: ["slug", "date_updated", "date_created"],
            filter: { status: { _eq: "published" } },
            limit: -1,
          })
        ),
      ]);

      const electionsLastmod = getLatestSitemapDate(elections as any[]);
      const departementsLastmod = getLatestSitemapDate(departements as any[]);
      const communesLastmod = getLatestSitemapDate(communes as any[]);
      const circonscriptionsLastmod = getLatestSitemapDate(circonscriptions as any[]);
      const carteLastmod = getLatestSitemapDate([
        ...(departements as any[]),
        ...(communes as any[]),
        ...(circonscriptions as any[]),
      ]);

      // 1. URLs liées au slug d'élection (Candidats, Fiche élection)
      for (const election of elections as any[]) {
        const s = election.slug;
        const lastmod = normalizeSitemapDate(election.date_updated || election.date_created);
        if (!s) continue;

        // Page élection
        urls.push({
          loc: `/elections/${s}`,
          ...(lastmod ? { lastmod } : {}),
        });

        // Candidats (Toujours sous slug)
        urls.push({
          loc: `/${s}/candidats`,
          ...(lastmod ? { lastmod } : electionsLastmod ? { lastmod: electionsLastmod } : {}),
        });
      }

      // 2. URLs de la Carte Électorale (Désormais à la racine /carte-electorale)
      urls.push({ loc: `/carte-electorale`, ...(carteLastmod ? { lastmod: carteLastmod } : {}) });
      urls.push({ loc: `/carte-electorale/departements`, ...(departementsLastmod ? { lastmod: departementsLastmod } : {}) });
      urls.push({ loc: `/carte-electorale/communes`, ...(communesLastmod ? { lastmod: communesLastmod } : {}) });
      urls.push({ loc: `/carte-electorale/circonscriptions`, ...(circonscriptionsLastmod ? { lastmod: circonscriptionsLastmod } : {}) });

      // Pages de détail pour les entités géographiques
      for (const d of departements as any[]) {
        const lastmod = normalizeSitemapDate(d.date_updated || d.date_created);
        if (d.slug) urls.push({ loc: `/carte-electorale/departements/${d.slug}`, ...(lastmod ? { lastmod } : {}) });
      }
      for (const c of communes as any[]) {
        const lastmod = normalizeSitemapDate(c.date_updated || c.date_created);
        if (c.slug) urls.push({ loc: `/carte-electorale/communes/${c.slug}`, ...(lastmod ? { lastmod } : {}) });
      }
      for (const circ of circonscriptions as any[]) {
        const lastmod = normalizeSitemapDate(circ.date_updated || circ.date_created);
        if (circ.slug) urls.push({ loc: `/carte-electorale/circonscriptions/${circ.slug}`, ...(lastmod ? { lastmod } : {}) });
      }

      return urls;
    } catch {
      // Ne jamais faire planter le sitemap si le CMS est indisponible
      return [];
    }
  },
  {
    maxAge: 60,
    staleMaxAge: -1,
    name: "sitemap-elections",
    getKey: () => "sitemap-elections",
  }
);
