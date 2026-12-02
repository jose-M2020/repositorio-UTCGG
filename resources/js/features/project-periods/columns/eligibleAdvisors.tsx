import { createDataTableColumnHelper } from '@/shared/components/dataTable';
import type { EligibleAdvisor } from '../types';

const columnHelper = createDataTableColumnHelper<EligibleAdvisor>();

const formatRatio = (ratio: number) =>
  ratio === Number.POSITIVE_INFINITY ? '—' : ratio.toFixed(2);

export const createEligibleAdvisorsColumns = () => [
  columnHelper.accessor('name', {
    header: 'Asesor',
    size: 280,
    minSize: 160,
    cell: ({ getValue }) => getValue(),
  }),
  columnHelper.accessor('load', {
    header: 'Carga',
    size: 96,
    minSize: 72,
    cell: ({ getValue }) => getValue(),
  }),
  columnHelper.accessor('capacity', {
    header: 'Capacidad',
    size: 110,
    minSize: 88,
    cell: ({ getValue }) => getValue(),
  }),
  columnHelper.accessor('ratio', {
    header: 'Ratio',
    size: 96,
    minSize: 72,
    cell: ({ getValue }) => formatRatio(getValue()),
  }),
];
