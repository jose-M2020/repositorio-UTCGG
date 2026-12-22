import { createDataTableColumnHelper } from '@/shared/components/dataTable';
import type { RepositoryBusinessAdvisorHistoryItem } from '../../shared/types';
import { formatDate, presentText } from '../components/manage/format';
import { ReleasedAtCell } from './ReleasedAtCell';

const columnHelper =
  createDataTableColumnHelper<RepositoryBusinessAdvisorHistoryItem>();

export const createBusinessAdvisorHistoryColumns = () => [
  columnHelper.accessor('full_name', {
    header: 'Asesor',
    size: 200,
    cell: ({ row }) => (
      <div className="min-w-0">
        <p className="truncate font-medium text-foreground">
          {presentText(row.original.full_name) ?? 'Asesor'}
        </p>
        {row.original.job_title ? (
          <p className="truncate text-xs text-muted-foreground">
            {row.original.job_title}
          </p>
        ) : null}
      </div>
    ),
  }),
  columnHelper.accessor('company_name', {
    header: 'Empresa',
    size: 160,
    cell: ({ getValue }) => presentText(getValue()) ?? '—',
  }),
  columnHelper.accessor('acceptance_status_label', {
    header: 'Estado',
    size: 120,
  }),
  columnHelper.accessor('assigned_at', {
    header: 'Asignado',
    size: 120,
    cell: ({ getValue }) => formatDate(getValue()) ?? '—',
    meta: { cellClassName: 'text-muted-foreground' },
  }),
  columnHelper.accessor('released_at', {
    header: 'Liberado',
    size: 120,
    cell: ({ getValue }) => <ReleasedAtCell value={getValue()} />,
  }),
];
