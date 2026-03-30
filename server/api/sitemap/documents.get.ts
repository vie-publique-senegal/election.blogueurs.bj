import { readItems } from "@directus/sdk";
import { normalizeSitemapDate } from "../../utils/sitemap";

/**
 * GET /api/sitemap/documents
 * Génère les URLs dynamiques pour le sitemap :
 *   - /documents/[slug]
 */
export default cachedHandler(
  async () => {
    try {
      const directus = getCmsClient();

      const docs = await directus.request(
        readItems("documents", {
          fields: ["slug", "publish_date"],
          filter: { status: { _eq: "published" } },
          limit: -1,
          sort: ["-publish_date"],
        })
      );

      return (docs as any[])
        .filter((d) => d.slug)
        .map((d) => ({
          loc: `/documents/${d.slug}`,
          ...(normalizeSitemapDate(d.publish_date) ? { lastmod: normalizeSitemapDate(d.publish_date) } : {}),
        }));
    } catch {
      return [];
    }
  },
  {
    maxAge: 60,
    staleMaxAge: -1,
    name: "sitemap-documents",
    getKey: () => "sitemap-documents",
  }
);
