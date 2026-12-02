import { DataTable } from '@/shared/components/dataTable';
import { createCoverageByCareerColumns } from '../../columns/coverageByCareer';
import type { PeriodCoverage } from '../../types';

type CoverageByCareerTableProps = {
  rows: PeriodCoverage['by_career'];
};

export const CoverageByCareerTable = ({ rows }: CoverageByCareerTableProps) => {
  const columns = createCoverageByCareerColumns();

  return (
    <DataTable
      columns={columns}
      data={rows}
      emptyText="Sin datos de cobertura."
      pagination={false}
      tableOptions={{
        getRowId: (row) => String(row.career_id),
      }}
    />
  );
};
