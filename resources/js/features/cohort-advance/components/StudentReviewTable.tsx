import type { OnChangeFn, RowSelectionState } from '@tanstack/react-table';
import { DataTable } from '@/shared/components/dataTable';
import { createPreviewRowsColumns } from '../columns/previewRows';
import type {
  CohortAdvanceCareerOption,
  StageBoundaryDecision,
} from '../types';
import type { CohortPreviewRow } from '../types/api';
import { getRowStatus } from '../utils/actionLabels';

type StudentReviewTableProps = {
  rows: CohortPreviewRow[];
  careers: CohortAdvanceCareerOption[];
  loading?: boolean;
  rowSelection: RowSelectionState;
  boundaryDecisions: Record<number, StageBoundaryDecision>;
  onRowSelectionChange: OnChangeFn<RowSelectionState>;
  onBoundaryDecisionChange: (
    studentProfileId: number,
    decision: StageBoundaryDecision | null,
  ) => void;
};

export const StudentReviewTable = ({
  rows,
  careers,
  loading = false,
  rowSelection,
  boundaryDecisions,
  onRowSelectionChange,
  onBoundaryDecisionChange,
}: StudentReviewTableProps) => {
  const columns = createPreviewRowsColumns({
    careers,
    boundaryDecisions,
    onBoundaryDecisionChange,
  });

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
        onRowSelectionChange,
      }}
    />
  );
};
