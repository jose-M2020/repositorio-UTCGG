import { createDataTableColumnHelper } from '@/shared/components/dataTable';
import type { RepositoryAdvisorSummary } from '../../shared/types';
import { formatDate, presentText } from '../components/manage/format';
import { ReleasedAtCell } from './ReleasedAtCell';

const columnHelper = createDataTableColumnHelper<RepositoryAdvisorSummary>();

export const createAdvisorHistoryColumns = () => [
  columnHelper.accessor('name', {
    header: 'Docente',
    size: 200,
    cell: ({ getValue }) => presentText(getValue()) ?? 'Docente',
    meta: { cellClassName: 'font-medium' },
  }),
  columnHelper.accessor('role_label', {
    header: 'Rol',
    size: 120,
    cell: ({ getValue }) => presentText(getValue()) ?? 'Asesor',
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
  columnHelper.accessor('override_reason', {
    header: 'Excepción',
    size: 200,
    cell: ({ getValue }) => presentText(getValue()) ?? '—',
    meta: { cellClassName: 'whitespace-normal text-muted-foreground' },
  }),
];
