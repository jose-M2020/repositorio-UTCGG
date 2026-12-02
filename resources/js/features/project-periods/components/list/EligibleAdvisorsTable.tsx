import { DataTable } from '@/shared/components/dataTable';
import { createEligibleAdvisorsColumns } from '../../columns/eligibleAdvisors';
import type { EligibleAdvisor } from '../../types';

type EligibleAdvisorsTableProps = {
  advisors: EligibleAdvisor[];
};

export const EligibleAdvisorsTable = ({
  advisors,
}: EligibleAdvisorsTableProps) => {
  const columns = createEligibleAdvisorsColumns();

  return (
    <DataTable
      columns={columns}
      data={advisors}
      emptyText="No hay asesores elegibles."
      pagination={false}
      tableOptions={{
        getRowId: (row) => String(row.user_id),
      }}
    />
  );
};
