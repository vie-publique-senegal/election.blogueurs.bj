import { readItems } from "@directus/sdk";

export default cachedHandler(
  async () => {
    try {
      const directus = getCmsClient();

      const data = await directus.request(
        readItems("site_partners", {
          fields: ["id", "name", "logo_light", "logo_dark", "website", "slug"],
          filter: { status: { _eq: "published" } },
          sort: ["sort"],
          limit: -1,
        })
      );

      return { data };
    } catch (error: any) {
      throw createError(
        safeErrorMessage(error, "Une erreur est survenue lors de la récupération des partenaires")
      );
    }
  },
  {
    maxAge: 300,
    staleMaxAge: -1,
    name: "site-partners",
    getKey: () => "site-partners",
  }
);
