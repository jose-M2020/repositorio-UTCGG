import { DataTable } from '@/shared/components/dataTable';
import { Skeleton } from '@/shared/components/ui';
import {
  createAdvisingAssignmentsColumns,
  createAdvisingCapacitiesColumns,
} from '../../../../columns/show';
import type { AdvisingData } from '../../../../types/show';

type AdvisingTabProps = {
  advising?: AdvisingData;
  loading?: boolean;
};

export const AdvisingTab = ({ advising, loading }: AdvisingTabProps) => {
  if (loading || !advising) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-40 w-full rounded-xl" />
        <Skeleton className="h-40 w-full rounded-xl" />
      </div>
    );
  }

  const capacitiesColumns = createAdvisingCapacitiesColumns();
  const assignmentsColumns = createAdvisingAssignmentsColumns();

  return (
    <div className="space-y-6">
      <section className="space-y-3 rounded-xl border border-border bg-card p-6">
        <h2 className="text-base font-semibold">Carga por temporada</h2>
        <DataTable
          columns={capacitiesColumns}
          data={advising.capacities}
          emptyText="Sin cupos registrados."
          pagination={false}
          tableOptions={{
            getRowId: (row) => String(row.id),
          }}
        />
      </section>

      <section className="space-y-3 rounded-xl border border-border bg-card p-6">
        <h2 className="text-base font-semibold">Proyectos asesorados</h2>
        <DataTable
          columns={assignmentsColumns}
          data={advising.assignments}
          emptyText="Sin asignaciones."
          pagination={false}
          tableOptions={{
            getRowId: (row) => String(row.id),
          }}
        />
      </section>
    </div>
  );
};
