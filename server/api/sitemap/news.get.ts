import { readItems } from "@directus/sdk";

/**
 * GET /api/sitemap/news
 * Génère les URLs dynamiques pour le sitemap :
 *   - /actualites/[slug]
 */
export default cachedHandler(
  async () => {
    try {
      const directus = getCmsClient();

      const news = await directus.request(
        readItems("news", {
          fields: ["slug", "date_published"],
          filter: { status: { _eq: "published" } },
          limit: -1,
          sort: ["-date_published"],
        })
      );

      return (news as any[])
        .filter((n) => n.slug)
        .map((n) => ({
          loc: `/actualites/${n.slug}`,
          // Normalise la date Directus (ex: "2025-12-18T12:00:00" sans timezone)
          // en date W3C valide — on garde uniquement YYYY-MM-DD.
          ...(n.date_published ? { lastmod: n.date_published.split("T")[0] } : {}),
        }));
    } catch {
      return [];
    }
  },
  {
    maxAge: 60,
    staleMaxAge: -1,
    name: "sitemap-news",
    getKey: () => "sitemap-news",
  }
);
