import type { OnChangeFn, RowSelectionState } from '@tanstack/react-table';
import { DataTable } from '@/shared/components/dataTable';
import { createPreviewRowsColumns } from '../columns/previewRows';
import type { CohortPreviewRow } from '../types/api';
import { getRowStatus } from '../utils/actionLabels';

type StudentReviewTableProps = {
  rows: CohortPreviewRow[];
  loading?: boolean;
  rowSelection: RowSelectionState;
  onRowSelectionChange: OnChangeFn<RowSelectionState>;
};

const columns = createPreviewRowsColumns();

export const StudentReviewTable = ({
  rows,
  loading = false,
  rowSelection,
  onRowSelectionChange,
}: StudentReviewTableProps) => (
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
      onRowSelectionChange,
    }}
  />
);
