import type { OnChangeFn, RowSelectionState } from '@tanstack/react-table';
import {
  DataTable,
  DataTableGlobalSearch,
} from '@/shared/components/dataTable';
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
  <div className="hidden md:block">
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
        globalFilterFn: (row, _columnId, filterValue) => {
          const query = String(filterValue ?? '')
            .trim()
            .toLowerCase();
          if (!query) {
            return true;
          }

          const haystack = [
            row.original.full_name,
            row.original.student_number ?? '',
          ]
            .join(' ')
            .toLowerCase();

          return haystack.includes(query);
        },
      }}
      toolbar={(table) => (
        <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <DataTableGlobalSearch
            table={table}
            placeholder="Buscar por nombre o matrícula…"
          />
          <p className="text-xs text-slate-500">
            {table.getFilteredRowModel().rows.length} en la vista
          </p>
        </div>
      )}
    />
  </div>
);
