import { readItems } from "@directus/sdk";

export default cachedHandler(
  async (_event) => {
    try {
      const directus = getCmsClient();

      const results = await directus.request(
        readItems("documents", {
          aggregate: { count: ["id"] },
          groupBy: ["type"],
          filter: { status: { _eq: "published" } },
          limit: -1,
        } as any)
      );

      const types = (results as any[])
        .map((r: any) => r.type as string)
        .filter((t): t is string => !!t)
        .sort();

      return { data: types };
    } catch {
      return { data: [] };
    }
  },
  {
    maxAge: 300,
    staleMaxAge: -1,
    name: "document-types",
    getKey: () => "document-types",
  }
);
