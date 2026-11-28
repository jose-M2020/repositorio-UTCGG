import { createDataTableColumnHelper } from '@/shared/components/dataTable';
import { AcademicPeriodRowActions } from '../components/list/AcademicPeriodRowActions';
import { AcademicPeriodStatusBadge } from '../components/list/AcademicPeriodStatusBadge';
import type { AcademicPeriodItem } from '../types';

const columnHelper = createDataTableColumnHelper<AcademicPeriodItem>();

export const createAcademicPeriodsColumns = () => [
  columnHelper.accessor('sequence', {
    header: '#',
    size: 64,
    minSize: 56,
    cell: ({ getValue }) => getValue(),
  }),
  columnHelper.accessor('code', {
    header: 'Codigo',
    size: 100,
    minSize: 88,
    cell: ({ getValue }) => getValue(),
  }),
  columnHelper.accessor('name', {
    header: 'Nombre',
    size: 240,
    minSize: 160,
    cell: ({ getValue }) => getValue(),
  }),
  columnHelper.accessor('starts_at', {
    header: 'Inicio',
    size: 120,
    minSize: 100,
    cell: ({ getValue }) => getValue(),
  }),
  columnHelper.accessor('ends_at', {
    header: 'Fin',
    size: 120,
    minSize: 100,
    cell: ({ getValue }) => getValue(),
  }),
  columnHelper.accessor('status', {
    header: 'Estado',
    size: 120,
    minSize: 100,
    cell: ({ row }) => (
      <AcademicPeriodStatusBadge
        status={row.original.status}
        label={row.original.status_label}
      />
    ),
  }),
  columnHelper.display({
    id: 'actions',
    header: '',
    size: 140,
    minSize: 140,
    maxSize: 140,
    meta: {
      headerClassName: 'text-right',
      cellClassName: 'max-w-none overflow-visible text-right',
    },
    cell: ({ row }) => (
      <AcademicPeriodRowActions academicPeriod={row.original} />
    ),
  }),
];
