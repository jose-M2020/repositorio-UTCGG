import { createDataTableColumnHelper } from '@/shared/components/dataTable';
import type { PeriodCoverage } from '../types';

type CoverageByCareerRow = PeriodCoverage['by_career'][number];

const columnHelper = createDataTableColumnHelper<CoverageByCareerRow>();

export const createCoverageByCareerColumns = () => [
  columnHelper.accessor('career_name', {
    header: 'Carrera',
    size: 240,
    minSize: 160,
    cell: ({ getValue }) => getValue(),
  }),
  columnHelper.accessor('demand', {
    header: 'Demanda',
    size: 100,
    minSize: 80,
    cell: ({ getValue }) => getValue(),
  }),
  columnHelper.accessor('repositories', {
    header: 'Proyectos',
    size: 100,
    minSize: 80,
    cell: ({ getValue }) => getValue(),
  }),
  columnHelper.accessor('with_advisor', {
    header: 'Con asesor',
    size: 110,
    minSize: 88,
    cell: ({ getValue }) => getValue(),
  }),
  columnHelper.accessor('without_advisor', {
    header: 'Sin asesor',
    size: 110,
    minSize: 88,
    cell: ({ getValue }) => getValue(),
  }),
];
