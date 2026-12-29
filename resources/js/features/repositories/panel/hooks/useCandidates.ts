import { index as candidatesIndex } from '@/actions/App/Http/Controllers/RepositoryCandidateController';
import { usePaginatedSearch } from '@/shared/hooks/use-paginated-search';
import type { RepositoryCandidate } from '../types/api';

export type CandidateFilters = {
  /** Only users enrolled in the period that have no project in it. */
  periodId?: number | null;
  career?: string | null;
  /** The project type has an open team: any career and term. */
  openTeam?: boolean;
  /** Not offered again; unless the team is open, the others share the term. */
  leadId?: number | null;
};

const candidatesUrl = ({
  periodId,
  career,
  openTeam,
  leadId,
}: CandidateFilters) =>
  candidatesIndex.url({
    query: {
      ...(periodId ? { project_period_id: periodId } : {}),
      ...(openTeam ? { open_team: 1 } : career ? { career } : {}),
      ...(leadId ? { lead_user_id: leadId } : {}),
    },
  });

/**
 * Students who can join the project. Give the component that uses it a `key`
 * built from the filters so it starts over when they change.
 */
export const useCandidates = (filters: CandidateFilters) =>
  usePaginatedSearch<RepositoryCandidate>(candidatesUrl(filters));
