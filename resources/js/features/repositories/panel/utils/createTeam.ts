import type { CandidateFilters } from '../hooks/useCandidates';
import {
  REPOSITORY_CREATE_MODES,
  type RepositoryCreateOptions,
} from '../types/api';
import type { RepositoryCreateData } from '../types/repositoryCreateForm';
import { ownProjectOf } from './ownProject';
import { hasOpenTeam, needsLead } from './staffProject';

type CreateTeam = {
  /** Staff choose the lead; an academic user who creates it already is. */
  isLeadNeeded: boolean;
  /** Who can collaborate in the project chosen so far. */
  filters: CandidateFilters;
};

export const createTeamOf = (
  data: RepositoryCreateData,
  options: RepositoryCreateOptions,
): CreateTeam => {
  if (options.mode === REPOSITORY_CREATE_MODES.ACADEMIC) {
    const project = ownProjectOf(options.projects, data.project_key);

    return {
      isLeadNeeded: false,
      filters: {
        periodId: project.project_period_id,
        career: project.career,
        openTeam: project.has_open_team,
      },
    };
  }

  const isLeadNeeded = needsLead(data, options);

  return {
    isLeadNeeded,
    filters: {
      periodId: Number(data.project_period_id) || null,
      career: isLeadNeeded ? data.lead?.career : data.career,
      openTeam: hasOpenTeam(data.project_type, options),
      leadId: isLeadNeeded ? data.lead?.id : null,
    },
  };
};
