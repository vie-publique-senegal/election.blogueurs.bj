import { readItems } from "@directus/sdk";

export default cachedHandler(
  async (event) => {
    const query = getQuery(event);
    const electionId = query.electionId;

    try {
      const directus = getCmsClient();

      const filter: any = {};

      if (electionId) {
        // Filtre uniquement sur l'id — pas de filtre sur le statut de l'élection
        filter.election = { id: { _eq: electionId } };
      } else {
        // Sans élection précisée, exclure les élections archivées
        filter.election = { status: { _neq: "archived" } };
      }

      // Requête sur les listes électorales avec les candidats via M2M
      const listsData = await directus.request(
        readItems("election_electoral_lists", {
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
            "coalition.voix",
            "coalition.pourcentage",
            "programme.id",
            "programme.slug",
            "programme.title",
            "programme.description",
            "programme.content_markdown",
            // M2M via junction election_electoral_lists_election_candidates
            "candidates.election_candidates_id.id",
            "candidates.election_candidates_id.first_name",
            "candidates.election_candidates_id.last_name",
            "candidates.election_candidates_id.position",
            "candidates.election_candidates_id.photo",
            "candidates.election_candidates_id.profession",
            "candidates.election_candidates_id.birthdate",
            "candidates.election_candidates_id.birthplace",
            "candidates.election_candidates_id.biography",
            "candidates.election_candidates_id.portrait",
            "candidates.election_candidates_id.slug",
            "candidates.election_candidates_id.gender",
            "candidates.election_candidates_id.facebook",
            "candidates.election_candidates_id.twitter",
            "candidates.election_candidates_id.linkedin",
            "candidates.election_candidates_id.status",
          ] as any,
          filter,
          sort: ["coalition.list_order", "name"] as any,
        })
      );

      return {
        data: listsData,
      };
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
