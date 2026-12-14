import { useShallow } from 'zustand/react/shallow';
import { DataTable } from '@/shared/components/dataTable';
import { createPreviewRowsColumns } from '../columns/previewRows';
import { useCohortAdvanceStore } from '../store';
import type { CohortAdvanceCareerOption } from '../types';
import type { CohortPreviewRow } from '../types/api';
import { getRowStatus } from '../utils/actionLabels';

type StudentReviewTableProps = {
  rows: CohortPreviewRow[];
  careers: CohortAdvanceCareerOption[];
  loading?: boolean;
};

export const StudentReviewTable = ({
  rows,
  careers,
  loading = false,
}: StudentReviewTableProps) => {
  const { rowSelection, setRowSelection } = useCohortAdvanceStore(
    useShallow((state) => ({
      rowSelection: state.rowSelection,
      setRowSelection: state.setRowSelection,
    })),
  );

  const columns = createPreviewRowsColumns({ careers });

  return (
    <DataTable<CohortPreviewRow>
      columns={columns}
      data={rows}
      loading={loading}
      emptyText="Ningún alumno cumple el filtro actual."
      tableOptions={{
        getRowId: (row) => String(row.student_profile_id),
        enableRowSelection: (row) => {
          const status = getRowStatus(row.original);
          return status === 'will_update' || status === 'needs_decision';
        },
        state: { rowSelection },
        onRowSelectionChange: setRowSelection,
      }}
    />
  );
};
