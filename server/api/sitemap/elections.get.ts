import { readItems } from "@directus/sdk";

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
      const urls: { loc: string }[] = [];

      const [elections, departements, communes, circonscriptions] = await Promise.all([
        directus.request(
          readItems("elections", {
            fields: ["slug"],
            filter: { status: { _neq: "archived" } },
            limit: -1,
          })
        ),
        directus.request(
          readItems("lei_departements", {
            fields: ["slug"],
            filter: { status: { _eq: "published" } },
            limit: -1,
          })
        ),
        directus.request(
          readItems("lei_communes", {
            fields: ["slug"],
            filter: { status: { _eq: "published" } },
            limit: -1,
          })
        ),
        directus.request(
          readItems("lei_circonscriptions", {
            fields: ["slug"],
            filter: { status: { _eq: "published" } },
            limit: -1,
          })
        ),
      ]);

      // 1. URLs liées au slug d'élection (Candidats, Fiche élection)
      for (const election of elections as any[]) {
        const s = election.slug;
        if (!s) continue;

        // Page élection
        urls.push({ loc: `/elections/${s}` });

        // Candidats (Toujours sous slug)
        urls.push({ loc: `/${s}/candidats` });
      }

      // 2. URLs de la Carte Électorale (Désormais à la racine /carte-electorale)
      urls.push({ loc: `/carte-electorale` });
      urls.push({ loc: `/carte-electorale/departements` });
      urls.push({ loc: `/carte-electorale/communes` });
      urls.push({ loc: `/carte-electorale/circonscriptions` });

      // Pages de détail pour les entités géographiques
      for (const d of departements as any[]) {
        if (d.slug) urls.push({ loc: `/carte-electorale/departements/${d.slug}` });
      }
      for (const c of communes as any[]) {
        if (c.slug) urls.push({ loc: `/carte-electorale/communes/${c.slug}` });
      }
      for (const circ of circonscriptions as any[]) {
        if (circ.slug) urls.push({ loc: `/carte-electorale/circonscriptions/${circ.slug}` });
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
