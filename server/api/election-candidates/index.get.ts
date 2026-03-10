import { readItems } from "@directus/sdk";

export default cachedHandler(
  async (event) => {
    const query = getQuery(event);
    const electionId = query.electionId;

    try {
      const directus = getCmsClient();

      const filter: any = {
        status: { _eq: "published" },
        // Exclure les candidats liés à des élections archivées
        electoral_list: {
          election: { status: { _neq: "archived" } },
        },
      };

      if (electionId) {
        filter.electoral_list.election = {
          ...filter.electoral_list.election,
          id: { _eq: electionId },
        };
      }

      // color et logo sont dans election_coalition, pas dans election_electoral_lists
      const candidatesData = await directus.request(
        readItems("election_candidates", {
          fields: [
            "id",
            "first_name",
            "last_name",
            "position",
            "photo",
            "profession",
            "birthdate",
            "birthplace",
            "biography",
            "programme",
            "slug",
            "gender",
            "electoral_list.id",
            "electoral_list.name",
            "electoral_list.slug",
            "electoral_list.election.id",
            "electoral_list.election.type",
            "electoral_list.election.status",
            "electoral_list.coalition.id",
            "electoral_list.coalition.name",
            "electoral_list.coalition.acronym",
            "electoral_list.coalition.color",
            "electoral_list.coalition.logo",
            "electoral_list.coalition.type",
          ],
          filter,
          sort: ["electoral_list.name", "position"],
        })
      );

      return {
        data: candidatesData,
      };
    } catch (error: any) {
      throw createError({
        statusCode: error.errors?.[0]?.extensions?.code || 500,
        message: error.errors?.[0]?.message || "Une erreur est survenue lors de la récupération des candidats",
      });
    }
  },
  {
    maxAge: 60 * 60, // 1 hour
    name: "election_candidates",
    getKey: (event) => {
      const query = getQuery(event);
      return `election-candidates-${JSON.stringify(query)}`;
    },
  }
);
