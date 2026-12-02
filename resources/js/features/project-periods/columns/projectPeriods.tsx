import { createDataTableColumnHelper } from '@/shared/components/dataTable';
import { ProjectPeriodStatusBadge } from '../components/detail/ProjectPeriodStatusBadge';
import { ProjectPeriodRowActions } from '../components/list/ProjectPeriodRowActions';
import type { ProjectPeriodItem } from '../types';

const columnHelper = createDataTableColumnHelper<ProjectPeriodItem>();

export const createProjectPeriodsColumns = () => [
  columnHelper.accessor('display_name', {
    header: 'Nombre',
    size: 260,
    minSize: 180,
    cell: ({ getValue }) => getValue(),
  }),
  columnHelper.accessor('project_type', {
    header: 'Tipo',
    size: 160,
    minSize: 120,
    cell: ({ getValue }) => getValue() ?? '—',
  }),
  columnHelper.display({
    id: 'dates',
    header: 'Fechas',
    size: 220,
    minSize: 160,
    cell: ({ row }) =>
      `${row.original.effective_starts_at ?? '—'} — ${row.original.effective_ends_at ?? '—'}`,
  }),
  columnHelper.accessor('status', {
    header: 'Estado',
    size: 120,
    minSize: 100,
    cell: ({ row }) => (
      <ProjectPeriodStatusBadge
        status={row.original.status}
        label={row.original.status_label}
      />
    ),
  }),
  columnHelper.display({
    id: 'actions',
    header: '',
    size: 100,
    minSize: 100,
    maxSize: 100,
    meta: {
      headerClassName: 'text-right',
      cellClassName: 'max-w-none overflow-visible text-right',
    },
    cell: ({ row }) => <ProjectPeriodRowActions period={row.original} />,
  }),
];
