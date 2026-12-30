import type { RepositoryFormErrors } from '../../../shared/types';
import type { RepositoryCreateOptions } from '../../types/api';
import type {
  RepositoryCreateData,
  RepositoryCreateFormApi,
} from '../../types/repositoryCreateForm';
import { createTeamOf } from '../../utils/createTeam';
import { CollaboratorsPicker } from './CollaboratorsPicker';
import { LeadField } from './LeadField';
import { RepositoryCreateStep } from './RepositoryCreateStep';

type RepositoryCreateStepTeamProps = {
  form: RepositoryCreateFormApi;
  isActive: boolean;
  options: RepositoryCreateOptions;
};

/** `member_ids` or one of its items (`member_ids.0`). */
const memberError = (errors: RepositoryFormErrors) =>
  Object.entries(errors).find(([key]) => key.startsWith('member_ids'))?.[1];

export const RepositoryCreateStepTeam = ({
  form,
  isActive,
  options,
}: RepositoryCreateStepTeamProps) => {
  const { data } = form;
  // The lead is sent, and rejected, as `lead_user_id`.
  const errors = form.errors as RepositoryFormErrors;
  const { isLeadNeeded, filters } = createTeamOf(data, options);

  // Who can collaborate depends on the lead or, without one, on the career.
  const canAddMembers = isLeadNeeded
    ? Boolean(filters.leadId)
    : Boolean(filters.career || filters.openTeam);

  const change = (changes: Partial<RepositoryCreateData>) => {
    form.setData((current) => ({ ...current, ...changes }));
    form.clearErrors();
  };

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
          value={data.lead}
          onValueChange={(lead) => change({ lead, member_ids: [] })}
          error={errors.lead_user_id}
        />
      ) : null}

      {canAddMembers ? (
        <CollaboratorsPicker
          key={JSON.stringify(filters)}
          filters={filters}
          selectedIds={data.member_ids}
          onSelectedChange={(ids) => change({ member_ids: ids })}
          error={memberError(errors)}
        />
      ) : null}
    </RepositoryCreateStep>
  );
};
