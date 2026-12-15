import type { ReactNode } from 'react';
import { DataTable } from '@/shared/components/dataTable';
import { Badge, Skeleton } from '@/shared/components/ui';
import {
  createPlanRequirementsColumns,
  createTermChangesColumns,
} from '../../../columns/show';
import type { TrajectoryData } from '../../../types/show';

type TrajectoryTabProps = {
  trajectory?: TrajectoryData;
  loading?: boolean;
};

const Definition = ({
  label,
  value,
  hint,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
}) => (
  <div>
    <dt className="text-sm text-muted-foreground" title={hint}>
      {label}
    </dt>
    <dd className="font-medium text-foreground">{value ?? '—'}</dd>
  </div>
);

export const TrajectoryTab = ({ trajectory, loading }: TrajectoryTabProps) => {
  if (loading || !trajectory) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    );
  }

  const planRequirementsColumns = createPlanRequirementsColumns();
  const termChangesColumns = createTermChangesColumns();

  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <h2 className="text-base font-semibold">Etapas</h2>
        {trajectory.stages.length === 0 ? (
          <p className="text-sm text-muted-foreground">Sin registros de etapa.</p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {trajectory.stages.map((stage) => (
              <article
                key={stage.id}
                className="space-y-2 rounded-xl border border-border bg-card p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-medium">
                    {stage.degree_title ?? stage.education_level ?? 'Etapa'}
                  </h3>
                  <Badge variant="outline">{stage.status_label}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  Inicio:{' '}
                  {stage.started_period
                    ? `${stage.started_period.code}`
                    : '—'}
                  {stage.graduated_period
                    ? ` · Egreso: ${stage.graduated_period.code}`
                    : ''}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3 rounded-xl border border-border bg-card p-6">
        <h2 className="text-base font-semibold">Checklist del plan</h2>
        <DataTable
          columns={planRequirementsColumns}
          data={trajectory.plan_requirements}
          emptyText="El plan no tiene requisitos de proyecto."
          pagination={false}
          tableOptions={{
            getRowId: (row) => String(row.id),
          }}
        />
      </section>

      {trajectory.cycle_details ? (
        <section className="space-y-4 rounded-xl border border-border bg-card p-6">
          <h2 className="text-base font-semibold">Detalles del ciclo</h2>
          <dl className="grid gap-4 sm:grid-cols-2">
            <Definition
              label="Periodo de ingreso"
              value={
                trajectory.cycle_details.entry_period
                  ? `${trajectory.cycle_details.entry_period.code} — ${trajectory.cycle_details.entry_period.name}`
                  : null
              }
            />
            <Definition
              label="Cuatrimestre confirmado para"
              hint="Periodo escolar para el que el cuatrimestre actual está confirmado (ancla)."
              value={
                trajectory.cycle_details.term_anchor
                  ? `${trajectory.cycle_details.term_anchor.code} — ${trajectory.cycle_details.term_anchor.name}`
                  : null
              }
            />
            <Definition
              label="Estado vigente desde"
              value={
                trajectory.cycle_details.status_since
                  ? `${trajectory.cycle_details.status_since.code}`
                  : null
              }
            />
            <Definition
              label="Fecha de admisión"
              value={trajectory.cycle_details.admission_date}
            />
            <Definition
              label="Fecha de egreso"
              value={trajectory.cycle_details.graduation_date}
            />
          </dl>
        </section>
      ) : null}

      <section className="space-y-3 rounded-xl border border-border bg-card p-6">
        <h2 className="text-base font-semibold">Historial de cambios</h2>
        <DataTable
          columns={termChangesColumns}
          data={trajectory.term_changes}
          emptyText="Sin cambios registrados."
          pagination={false}
          tableOptions={{
            getRowId: (row) => String(row.id),
          }}
        />
      </section>
    </div>
  );
};
