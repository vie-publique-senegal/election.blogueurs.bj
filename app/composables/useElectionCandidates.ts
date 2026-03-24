export interface Candidate {
  id: string;
  first_name: string;
  last_name: string;
  position: number;
  photo?: string;
  profession?: string;
  biography?: string;
  portrait?: string;
  slug?: string;
  gender?: string;
  birthdate?: string;
  birthplace?: string;
  facebook?: string;
  twitter?: string;
  linkedin?: string;
  electoral_list: {
    id: string;
    name: string;
    slug?: string;
    election: {
      id: string;
      type: string;
      status?: string;
    };
    coalition: {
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
  };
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

  const collection = useCmsCollection<Candidate>({
    collection: 'election-candidates',
    filters,
    sort: 'electoral_list.name,position',
  });

  // Group candidates by electoral list for Presidential (Tickets)
  const presidentialTickets = computed(() => {
    const tickets: Record<string, { president?: Candidate; vicePresident?: Candidate, list: any }> = {};
    
    collection.items.value.forEach(candidate => {
      const listId = candidate.electoral_list.id;
      if (!tickets[listId]) {
        tickets[listId] = { list: candidate.electoral_list };
      }
      
      if (candidate.position === 1) {
        tickets[listId].president = candidate;
      } else if (candidate.position === 2) {
        tickets[listId].vicePresident = candidate;
      }
    });
    
    return Object.values(tickets).sort((a, b) => {
      const orderA = a.list?.coalition?.list_order ?? Infinity;
      const orderB = b.list?.coalition?.list_order ?? Infinity;
      return orderA - orderB;
    });
  });

  return {
    candidates: collection.items,
    presidentialTickets,
    loading: collection.loading,
    error: collection.error,
    refresh: collection.refresh,
  };
};
