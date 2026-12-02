import { Form } from '@inertiajs/react';
import { applyDistribution } from '@/actions/App/Http/Controllers/RepositoryAdvisorController';
import { Button } from '@/shared/components/ui';
import type { DistributionAssignment } from '../../types';
import { SectionCard } from './SectionCard';

type ProjectPeriodDistributionSectionProps = {
  periodId: number;
  proposal: DistributionAssignment[];
  onPropose: () => void;
};

export const ProjectPeriodDistributionSection = ({
  periodId,
  proposal,
  onPropose,
}: ProjectPeriodDistributionSectionProps) => {
  return (
    <SectionCard
      title="Reparto automático"
      description="Propón y confirma la asignación de asesores a repositorios."
      actions={
        <Button type="button" variant="outline" onClick={onPropose}>
          Proponer reparto
        </Button>
      }
    >
      {proposal.length > 0 ? (
        <div className="space-y-4">
          <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border text-sm">
            {proposal.map((row) => (
              <li
                key={row.repository_id}
                className="flex justify-between gap-2 px-4 py-3"
              >
                <span className="font-medium">Repo #{row.repository_id}</span>
                <span className="text-muted-foreground">
                  {row.uncovered || row.advisor_id === null
                    ? 'Sin cobertura'
                    : `Asesor #${row.advisor_id}`}
                </span>
              </li>
            ))}
          </ul>

          <Form {...applyDistribution.form(periodId)} className="space-y-3">
            {({ processing }) => (
              <>
                {proposal.map((row, index) => (
                  <div key={row.repository_id}>
                    <input
                      type="hidden"
                      name={`assignments[${index}][repository_id]`}
                      value={row.repository_id}
                    />
                    <input
                      type="hidden"
                      name={`assignments[${index}][advisor_id]`}
                      value={row.advisor_id ?? ''}
                    />
                    <input
                      type="hidden"
                      name={`assignments[${index}][uncovered]`}
                      value={row.uncovered ? '1' : '0'}
                    />
                  </div>
                ))}
                <Button type="submit" disabled={processing}>
                  Confirmar reparto
                </Button>
              </>
            )}
          </Form>
        </div>
      ) : (
        <p className="rounded-lg border border-dashed border-border bg-muted/20 px-4 py-6 text-center text-sm text-muted-foreground">
          Genera una propuesta para revisar antes de aplicar.
        </p>
      )}
    </SectionCard>
  );
};
