import type { CohortAdvanceMode, StageBoundaryDecision } from '..';

/**
 * Mirrors App\Enums\CohortAdvanceRowAction (response contract, not a DB column).
 */
export const COHORT_PREVIEW_ROW_ACTION = {
  ADVANCE_TERM: 'advance_term',
  ANCHOR_ONLY: 'anchor_only',
  GRADUATE_STAGE: 'graduate_stage',
  NEEDS_DECISION: 'needs_decision',
  SKIP_EXCLUDED: 'skip_excluded',
  SKIP_ALREADY_ANCHORED: 'skip_already_anchored',
  SKIP_NO_NEXT_TERM: 'skip_no_next_term',
  SKIP_DESTINATION_NOT_FORWARD: 'skip_destination_not_forward',
  SKIP_DESTINATION_GAP: 'skip_destination_gap',
} as const;

export type CohortPreviewRowAction =
  (typeof COHORT_PREVIEW_ROW_ACTION)[keyof typeof COHORT_PREVIEW_ROW_ACTION];

export type CohortPreviewRow = {
  student_profile_id: number;
  full_name: string;
  student_number: string | null;
  generation?: string | null;
  career_id: number | null;
  career_code?: string | null;
  career_name?: string | null;
  current_term: number;
  to_term: number;
  stage_name?: string | null;
  stage_code?: string | null;
  at_stage_boundary: boolean;
  action: CohortPreviewRowAction | string;
  needs_decision?: boolean;
  stage_boundary_decision?: StageBoundaryDecision;
  applied?: boolean;
  error?: string;
};

export type CohortPreviewResult = {
  preview: boolean;
  processed: number;
  skipped: number;
  without_anchor: number;
  errors?: Array<{ student_profile_id: number; message: string }>;
  rows: CohortPreviewRow[];
};

export type CohortApplyResult = CohortPreviewResult;

export type CohortAdvancePayload = {
  destination_academic_period_id: number;
  mode: CohortAdvanceMode;
  career_ids: number[];
  entry_academic_period_ids: number[];
  preview: 0 | 1;
  excluded_student_ids: number[];
  stage_boundary_decisions: Record<string, StageBoundaryDecision>;
};
