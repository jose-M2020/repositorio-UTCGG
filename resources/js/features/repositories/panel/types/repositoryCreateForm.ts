import type { InertiaPrecognitiveFormProps } from '@inertiajs/react';
import type { RepositoryCandidate } from './api';

/** What the create page keeps while it is filled in. */
export type RepositoryCreateData = {
  title: string;
  description: string;
  /** As the server stores them: joined by commas. */
  keywords: string;
  /** Project an academic user chose. Staff fill in the fields below. */
  project_key: string;
  project_type: string;
  project_period_id: string;
  with_lead: boolean;
  career: string;
  academic_degree: string;
  /** Kept whole to show it; only its id is sent, as `lead_user_id`. */
  lead: RepositoryCandidate | null;
  member_ids: number[];
};

export type RepositoryCreateFormApi =
  InertiaPrecognitiveFormProps<RepositoryCreateData>;
