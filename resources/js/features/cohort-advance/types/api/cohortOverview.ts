export type CohortReferencePeriod = {
  id: number;
  code: string;
  name: string;
  sequence: number;
  status: string;
  matched_by: 'today' | 'current_status' | string;
};

export type CohortOverviewBucket = {
  career_id: number | null;
  career_code: string | null;
  career_name: string | null;
  entry_period_id: number | null;
  entry_period_code: string | null;
  entry_period_name: string | null;
  entry_sequence: number | null;
  generation: string | null;
  anchor_period_id: number | null;
  anchor_period_code: string | null;
  anchor_period_name: string | null;
  anchor_sequence: number | null;
  current_term: number | null;
  student_count: number;
};

export type CohortStatusOverview = {
  today: string;
  reference_period: CohortReferencePeriod | null;
  without_anchor_total: number;
  buckets: CohortOverviewBucket[];
};
