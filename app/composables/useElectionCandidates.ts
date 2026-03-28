export interface Candidate {
  id: string;
  first_name: string;
  last_name: string;
  position: number;
  photo?: string;
  profession?: string;
  short_bio?: string;
  long_bio?: string;
  slug?: string;
  gender?: string;
  birthdate?: string;
  birthplace?: string;
  facebook?: string;
  twitter?: string;
  linkedin?: string;
  status?: string;
}

export interface ElectoralList {
  id: string;
  name: string;
  slug?: string;
  // Champs résultats directement sur la liste électorale (nouveau schéma)
  voix?: number;
  pourcentage?: number;
  sieges?: number;
  sieges_departement?: number;
  sieges_national?: number;
  election: {
    id: string;
    type: string;
    status?: string;
  };
  coalition?: {
    id?: string;
    name?: string;
    acronym?: string;
    color?: string;
    logo?: string;
    type?: string;
    list_order?: number;
  };
  programme?: {
    id?: number;
    slug?: string;
    title?: string;
    description?: string;
    content_markdown?: string;
  };
  // M2M via junction election_electoral_lists_election_candidates
  candidates: Array<{
    election_candidates_id: Candidate;
  }>;
}

export interface CandidateOptions {
  electionId?: string | Ref<string>;
}

export const useElectionCandidates = (options: CandidateOptions = {}) => {
  const filters = computed(() => {
    const f: Record<string, any> = {};
    if (unref(options.electionId)) {
      f.electionId = unref(options.electionId);
    }
    return f;
  });

  const collection = useCmsCollection<ElectoralList>({
    collection: 'election-candidates',
    filters,
    sort: 'coalition.list_order,name',
  });

  // Construit les tickets présidentiels depuis les listes électorales (M2M)
  // L'ordre des candidats suit l'ordre d'attachement dans la junction table Directus,
  // car un même candidat peut être rattaché à plusieurs listes avec des rôles différents.
  // On ne se base PAS sur election_candidates.position qui est global et non per-list.
  const presidentialTickets = computed(() => {
    return collection.items.value.map(list => {
      // Ordre de la junction = ordre de rattachement dans Directus
      const listCandidates = (list.candidates ?? [])
        .map(j => j.election_candidates_id)
        .filter(c => c && (!c.status || c.status === 'published'));

      const president = listCandidates[0] ?? undefined;
      const vicePresident = listCandidates[1] ?? undefined;

      return { list, president, vicePresident };
    }).sort((a, b) => {
      const orderA = a.list?.coalition?.list_order ?? Infinity;
      const orderB = b.list?.coalition?.list_order ?? Infinity;
      return orderA - orderB;
    });
  });

  return {
    candidates: collection.items,
    // Liste plate : chaque candidat est accompagné de sa liste électorale
    allCandidates: computed(() =>
      collection.items.value.flatMap(list =>
        (list.candidates ?? [])
          .map(j => j.election_candidates_id)
          .filter(c => c)
          .map(c => ({ ...c, list }))
      )
    ),
    presidentialTickets,
    loading: collection.loading,
    error: collection.error,
    refresh: collection.refresh,
  };
};
