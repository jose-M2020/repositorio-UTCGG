import { createDataTableColumnHelper } from '@/shared/components/dataTable';
import { Badge } from '@/shared/components/ui';
import type { CareerAssignmentRow } from '../../types/show';

const columnHelper = createDataTableColumnHelper<CareerAssignmentRow>();

export const createCareerAssignmentsColumns = () => [
  columnHelper.display({
    id: 'career',
    header: 'Carrera',
    size: 220,
    cell: ({ row }) =>
      row.original.career_name ?? row.original.career_code ?? 'Carrera',
  }),
  columnHelper.accessor('position_label', {
    header: 'Cargo',
    size: 160,
  }),
  columnHelper.accessor('starts_at', {
    header: 'Desde',
    size: 120,
    cell: ({ getValue }) => getValue() ?? '—',
  }),
  columnHelper.accessor('ends_at', {
    header: 'Hasta',
    size: 120,
    cell: ({ getValue }) => getValue() ?? '—',
  }),
  columnHelper.accessor('is_active', {
    header: 'Estado',
    size: 110,
    cell: ({ getValue }) => (
      <Badge variant={getValue() ? 'secondary' : 'outline'}>
        {getValue() ? 'Vigente' : 'Histórico'}
      </Badge>
    ),
  }),
];
