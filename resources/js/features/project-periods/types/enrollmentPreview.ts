export type PreviewCandidate = {
  id: number;
  name: string;
  email: string;
  career: string | null;
  career_id: number | null;
  current_term: number | null;
  generation: string | null;
  plan_aligned: boolean;
};

export type PreviewResponse = {
  data: PreviewCandidate[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
};

export type PreviewFilters = {
  career_id?: number | null;
  current_term?: number | null;
  generation?: string | null;
  plan_aligned?: boolean;
  q?: string | null;
};

export const MAX_TERMS = 20;
export const MAX_ENROLLMENT_SELECTION = 200;
