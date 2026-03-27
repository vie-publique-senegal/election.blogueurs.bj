import { readItems } from "@directus/sdk";

export default cachedHandler(
  async (_event) => {
    try {
      const directus = getCmsClient();

      const results = await directus.request(
        readItems("news_category", {
          fields: ["slug", "name"],
          limit: -1,
        })
      );

      // Remove duplicates just in case there are any
      const uniqueMap = new Map();
      for (const item of results || []) {
        if (item.slug && !uniqueMap.has(item.slug)) {
          uniqueMap.set(item.slug, item);
        }
      }

      return { data: Array.from(uniqueMap.values()) };
    } catch {
      return { data: [] };
    }
  },
  {
    maxAge: 300,
    staleMaxAge: -1,
    name: "news-categories",
    getKey: () => "news-categories",
  }
);