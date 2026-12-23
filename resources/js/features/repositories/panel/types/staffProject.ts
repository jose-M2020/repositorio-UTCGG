import type { RepositoryCandidate } from './api';

/** Project data staff fill in; the lead's data replaces career and level. */
export type StaffProject = {
  projectType: string;
  periodId: string;
  withLead: boolean;
  lead: RepositoryCandidate | null;
  career: string;
  level: string;
};
