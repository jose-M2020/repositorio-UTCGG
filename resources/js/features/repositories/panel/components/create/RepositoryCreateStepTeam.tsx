import type { RepositoryFormErrors } from '../../../shared/types';
import type { CandidateFilters } from '../../hooks/useCandidates';
import type { RepositoryCandidate } from '../../types/api';
import { CollaboratorsPicker } from './CollaboratorsPicker';
import { LeadField } from './LeadField';
import { RepositoryCreateStep } from './RepositoryCreateStep';

type RepositoryCreateStepTeamProps = {
  errors: RepositoryFormErrors;
  isActive: boolean;
  /** Staff choose the lead; an academic user who creates it already is. */
  isLeadNeeded: boolean;
  lead: RepositoryCandidate | null;
  onLeadChange: (lead: RepositoryCandidate | null) => void;
  /** Period and career of the project; empty until staff choose them. */
  filters: CandidateFilters;
  memberIds: number[];
  onMemberIdsChange: (ids: number[]) => void;
};

const memberError = (errors: RepositoryFormErrors) =>
  Object.entries(errors).find(([key]) => key.startsWith('member_ids'))?.[1];

export const RepositoryCreateStepTeam = ({
  errors,
  isActive,
  isLeadNeeded,
  lead,
  onLeadChange,
  filters,
  memberIds,
  onMemberIdsChange,
}: RepositoryCreateStepTeamProps) => {
  // Who can collaborate depends on the lead or, without one, on the career.
  const canAddMembers = isLeadNeeded
    ? lead !== null
    : Boolean(filters.career || filters.openTeam);

  return (
    <RepositoryCreateStep
      title="Equipo"
      description="Puedes agregar o quitar alumnos después."
      isActive={isActive}
    >
      {isLeadNeeded ? (
        <LeadField
          key={`lead-${filters.periodId}`}
          filters={{ periodId: filters.periodId }}
          value={lead}
          onValueChange={onLeadChange}
          error={errors.lead_user_id}
        />
      ) : null}

      {canAddMembers ? (
        <CollaboratorsPicker
          key={JSON.stringify(filters)}
          filters={filters}
          selectedIds={memberIds}
          onSelectedChange={onMemberIdsChange}
          error={memberError(errors)}
        />
      ) : null}
    </RepositoryCreateStep>
  );
};
