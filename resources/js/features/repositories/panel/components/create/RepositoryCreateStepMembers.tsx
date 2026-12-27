import { useState } from 'react';
import { Badge } from '@/shared/components/ui';
import { formatUserName } from '@/shared/lib';
import type { RepositoryFormErrors } from '../../../shared/types';
import type { RepositoryCandidate } from '../../types/api';
import { teamEligibility } from '../../utils/teamEligibility';
import { CandidatePicker, type CandidateFilters } from './CandidatePicker';
import { RepositoryCreateStep } from './RepositoryCreateStep';

const MAX_COLLABORATORS = 8;

type RepositoryCreateStepMembersProps = {
  errors: RepositoryFormErrors;
  isActive: boolean;
  /** Period and career of the project; empty until staff choose them. */
  filters: CandidateFilters;
  /** Lead chosen by staff in Proyecto: already in the team, can't be removed. */
  lead?: RepositoryCandidate | null;
};

const memberError = (errors: RepositoryFormErrors) =>
  Object.entries(errors).find(([key]) => key.startsWith('member_ids'))?.[1];

/** Give it a `key` built from the filters: other project, other collaborators. */
export const RepositoryCreateStepMembers = ({
  errors,
  isActive,
  filters,
  lead = null,
}: RepositoryCreateStepMembersProps) => {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const error = memberError(errors);

  return (
    <RepositoryCreateStep
      title="Colaboradores"
      description={`Opcional. ${teamEligibility({
        openTeam: filters.openTeam,
        hasPeriod: Boolean(filters.periodId),
        careers: 'la misma carrera',
      })}.`}
      isActive={isActive}
    >
      {lead ? (
        <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/50 px-3 py-2.5">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">
              {formatUserName(lead)}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              Ya está incluido. Aquí agregas a los demás.
            </p>
          </div>
          <Badge variant="outline">Alumno titular</Badge>
        </div>
      ) : null}

      {filters.career ? (
        // Enter in the search must not submit the form from the last step.
        <div
          onKeyDown={(event) => {
            if (
              event.key === 'Enter' &&
              event.target instanceof HTMLInputElement
            ) {
              event.preventDefault();
            }
          }}
        >
          <CandidatePicker
            filters={filters}
            label="Alumnos disponibles"
            name="member_ids[]"
            selectedIds={selectedIds}
            onSelectedChange={setSelectedIds}
            multiple
            max={MAX_COLLABORATORS}
            emptyText="No hay alumnos disponibles."
          />
        </div>
      ) : null}

      <p className="text-xs text-muted-foreground" aria-live="polite">
        {selectedIds.length} de {MAX_COLLABORATORS} seleccionados
      </p>

      {error ? (
        <p role="alert" className="text-[0.8rem] font-medium text-destructive">
          {error}
        </p>
      ) : null}
    </RepositoryCreateStep>
  );
};
