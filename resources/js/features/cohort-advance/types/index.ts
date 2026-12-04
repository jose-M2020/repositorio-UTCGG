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

export type CohortPreviewRow = {
  student_profile_id: number;
  full_name: string;
  student_number: string | null;
  current_term: number;
  to_term: number;
  at_stage_boundary: boolean;
  action: string;
  needs_decision?: boolean;
};

export type CohortPreviewResult = {
  preview: boolean;
  processed: number;
  skipped: number;
  without_anchor: number;
  rows: CohortPreviewRow[];
};

export type TermImportResult = {
  preview: boolean;
  accepted: number;
  rejected: Array<{ line: number; student_number: string; reason: string }>;
};

export type CohortAdvanceTab = 'cohort' | 'import';
