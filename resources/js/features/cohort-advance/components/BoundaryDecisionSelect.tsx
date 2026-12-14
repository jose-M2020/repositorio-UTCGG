import { SelectField } from '@/shared/components/form';
import { BOUNDARY_DECISION_ITEMS } from '../constants/boundaryDecisions';
import { useCohortAdvanceStore } from '../store';
import type { StageBoundaryDecision } from '../types';

type BoundaryDecisionSelectProps = {
  studentProfileId: number;
  fullName: string;
  id: string;
  triggerClassName?: string;
};

export const BoundaryDecisionSelect = ({
  studentProfileId,
  fullName,
  id,
  triggerClassName,
}: BoundaryDecisionSelectProps) => {
  const value = useCohortAdvanceStore(
    (state) => state.boundaryDecisions[studentProfileId] ?? null,
  );
  const setBoundaryDecision = useCohortAdvanceStore(
    (state) => state.setBoundaryDecision,
  );

  return (
    <SelectField
      id={id}
      label="Decisión de etapa"
      hideLabel
      options={BOUNDARY_DECISION_ITEMS}
      value={value}
      onValueChange={(next) =>
        setBoundaryDecision(
          studentProfileId,
          next as StageBoundaryDecision | null,
        )
      }
      placeholder="Elegir decisión"
      triggerClassName={triggerClassName}
      aria-label={`Decisión para ${fullName}`}
    />
  );
};
