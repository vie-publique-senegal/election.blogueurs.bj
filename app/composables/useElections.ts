export interface Election {
  id: string;
  slug?: string;
  type: string;
  year: number;
  name: string;
  description?: string;
  status: string;
  election_date?: string;
  election_date_round_2?: string;
  rounds?: number;
  registered_voters?: number;
  voters_count?: number;
  null_ballots?: number;
  valid_votes?: number;
  absolute_majority?: number;
  national_quotient?: number;
  participation_rate?: number;
  registration_deadline?: string;
  campaign_start_date?: string;
  campaign_end_date?: string;
}

export const useElections = () => {
  const collection = useCmsCollection<Election>({
    collection: 'elections',
    sort: '-year',
  });

  return {
    elections: collection.items,
    loading: collection.loading,
    error: collection.error,
    refresh: collection.refresh,
  };
};
