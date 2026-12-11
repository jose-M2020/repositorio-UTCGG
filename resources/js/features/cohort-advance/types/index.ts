export type CohortAdvancePeriodOption = {
  id: number;
  code: string;
  name: string;
  status: string;
  sequence: number;
};

export type CohortAdvanceCareerOption = {
  id: number;
  code: string;
  name: string;
};

/** Intake cohort option keyed by entry_academic_period_id (generation is display only). */
export type CohortAdvanceEntryGenerationOption = {
  id: number;
  code: string;
  name: string;
  sequence: number;
  generation: string | null;
  career_ids: number[];
  min_anchor_sequence: number | null;
};

/** Feature-only modes for AdvanceCohortTermService (not a DB enum). */
export type CohortAdvanceMode = 'advance' | 'confirm';

/** Feature-only stage-boundary choices (not a DB enum). */
export type StageBoundaryDecision = 'continue' | 'graduate_stage';

/** UI status derived from preview rows. */
export type CohortPreviewRowStatus =
  | 'will_update'
  | 'needs_decision'
  | 'skipped';

export type CohortAdvanceTab = 'cohort' | 'import';

export type WizardStep = 1 | 2 | 3;
