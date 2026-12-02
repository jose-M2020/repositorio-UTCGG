import { Button } from '@/shared/components/ui';
import { AdvisorCapacityDialog } from '../form/AdvisorCapacityDialog';
import { EligibleAdvisorsTable } from '../list/EligibleAdvisorsTable';
import type { EligibleAdvisor, PeriodCapacity } from '../../types';
import { SectionCard } from './SectionCard';

type ProjectPeriodAdvisorsSectionProps = {
  periodId: number;
  eligibleAdvisors: EligibleAdvisor[];
  capacities: PeriodCapacity[];
  canManageCapacity: boolean;
};

export const ProjectPeriodAdvisorsSection = ({
  periodId,
  eligibleAdvisors,
  capacities,
  canManageCapacity,
}: ProjectPeriodAdvisorsSectionProps) => {
  return (
    <SectionCard
      title="Capacidad de asesores"
      description="Carga actual y topes por asesor elegible."
      actions={
        canManageCapacity ? (
          <AdvisorCapacityDialog
            periodId={periodId}
            eligibleAdvisors={eligibleAdvisors}
            trigger={<Button type="button" size="sm" variant="outline" />}
            triggerContent="Ajustar capacidad"
          />
        ) : null
      }
    >
      <EligibleAdvisorsTable advisors={eligibleAdvisors} />

      {capacities.length > 0 ? (
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-foreground">
            Ajustes guardados
          </h3>
          <ul className="space-y-1 text-sm text-muted-foreground">
            {capacities.map((capacity) => (
              <li key={capacity.id}>
                {capacity.name}: tope {capacity.max_projects ?? 'por defecto'},{' '}
                {capacity.is_available ? 'disponible' : 'no disponible'}
                {capacity.notes ? ` · ${capacity.notes}` : ''}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </SectionCard>
  );
};
