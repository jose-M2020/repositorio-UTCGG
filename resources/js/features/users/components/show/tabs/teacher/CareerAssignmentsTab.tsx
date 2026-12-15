import { DataTable } from '@/shared/components/dataTable';
import { Skeleton } from '@/shared/components/ui';
import { createCareerAssignmentsColumns } from '../../../../columns/show';
import type { CareerAssignmentRow } from '../../../../types/show';

type CareerAssignmentsTabProps = {
  assignments?: CareerAssignmentRow[];
  loading?: boolean;
};

export const CareerAssignmentsTab = ({
  assignments,
  loading,
}: CareerAssignmentsTabProps) => {
  if (loading || !assignments) {
    return <Skeleton className="h-48 w-full rounded-xl" />;
  }

  const columns = createCareerAssignmentsColumns();

  return (
    <section className="space-y-3 rounded-xl border border-border bg-card p-6">
      <h2 className="text-base font-semibold">Carreras y cargos</h2>
      <DataTable
        columns={columns}
        data={assignments}
        emptyText="Sin asignaciones."
        pagination={false}
        tableOptions={{
          getRowId: (row) => String(row.id),
        }}
      />
    </section>
  );
};
