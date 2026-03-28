import { safeReadItems } from "~~/server/utils/cms-safe-read";

export default cachedHandler(
  async (event) => {
    const query = getQuery(event);
    const electionId = query.electionId;

    try {
      const filter: any = {};

      if (electionId) {
        filter.election = { id: { _eq: electionId } };
      } else {
        filter.election = { status: { _neq: "archived" } };
      }

      const listsData = await safeReadItems("election_electoral_lists", {
        fields: [
          "id",
          "name",
          "slug",
          "election.id",
          "election.type",
          "election.status",
          "coalition.id",
          "coalition.name",
          "coalition.acronym",
          "coalition.color",
          "coalition.logo",
          "coalition.list_order",
          "programme.id",
          "programme.slug",
          "programme.title",
          "programme.description",
          "programme.content_markdown",
          // M2M via junction election_electoral_lists_election_candidates
          "candidates.election_candidates_id.*",
        ],
        optionalFields: ["voix", "pourcentage", "sieges", "sieges_departement", "sieges_national"],
        filter,
        sort: ["coalition.list_order", "name"],
      });

      return { data: listsData };
    } catch (error: any) {
      throw createError(
        safeErrorMessage(error, "Une erreur est survenue lors de la récupération des candidats")
      );
    }
  },
  {
    maxAge: 60,
    staleMaxAge: -1,
    name: "election_candidates",
    getKey: (event) => {
      const query = getQuery(event);
      return `election-candidates-${JSON.stringify(query)}`;
    },
  }
);
