import { readItems } from "@directus/sdk";

export default cachedHandler(
  async (event) => {
    const slug = getRouterParam(event, "slug");
    if (!slug) {
      throw createError({ statusCode: 400, message: "Le slug de l'élection est requis" });
    }

    try {
      const directus = getCmsClient();

      const results = await directus.request(
        readItems("elections", {
          filter: {
            _and: [
              {
                _or: [
                  { slug: { _eq: slug } },
                  { id: { _eq: Number(slug) || 0 } },
                ],
              },
              { status: { _neq: "archived" } },
            ],
          },
          fields: [
            "id", "type", "year", "name", "description", "slug", "status",
            "election_date", "election_date_round_2", "rounds",
            "registered_voters", "voters_count", "null_ballots", "valid_votes",
            "absolute_majority", "national_quotient", "participation_rate",
            "registration_deadline", "campaign_start_date", "campaign_end_date",
          ],
          limit: 1,
        })
      );

      const election = results[0];
      if (!election) {
        throw createError({ statusCode: 404, message: "Élection introuvable" });
      }

      return { data: election };
    } catch (error: any) {
      if (error.statusCode) throw error;
      throw createError(
        safeErrorMessage(error, "Impossible de récupérer l'élection")
      );
    }
  },
  {
    maxAge: 60,
    staleMaxAge: -1,
    name: "election-detail",
    getKey: (event) => `election-${getRouterParam(event, "slug")}`,
  }
);
