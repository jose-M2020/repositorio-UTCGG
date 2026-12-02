import { Button } from '@/shared/components/ui';
import { AdvisorCapacityDialog } from '../form/AdvisorCapacityDialog';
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
      <div className="overflow-hidden rounded-lg border border-border">
        <table className="min-w-full divide-y divide-border text-sm">
          <thead className="bg-muted/40">
            <tr>
              <th className="px-3 py-2 text-left font-medium">Asesor</th>
              <th className="px-3 py-2 text-left font-medium">Carga</th>
              <th className="px-3 py-2 text-left font-medium">Capacidad</th>
              <th className="px-3 py-2 text-left font-medium">Ratio</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {eligibleAdvisors.length > 0 ? (
              eligibleAdvisors.map((advisor) => (
                <tr key={advisor.user_id}>
                  <td className="px-3 py-2">{advisor.name}</td>
                  <td className="px-3 py-2">{advisor.load}</td>
                  <td className="px-3 py-2">{advisor.capacity}</td>
                  <td className="px-3 py-2">
                    {advisor.ratio === Number.POSITIVE_INFINITY
                      ? '—'
                      : advisor.ratio.toFixed(2)}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={4}
                  className="px-3 py-6 text-center text-muted-foreground"
                >
                  No hay asesores elegibles.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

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
