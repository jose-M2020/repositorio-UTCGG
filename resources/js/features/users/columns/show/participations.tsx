import { createDataTableColumnHelper } from '@/shared/components/dataTable';
import { Badge } from '@/shared/components/ui';
import type { ParticipationRow } from '../../types/show';

const columnHelper = createDataTableColumnHelper<ParticipationRow>();

export const createParticipationsColumns = () => [
  columnHelper.accessor('project_type', {
    header: 'Tipo',
    size: 180,
    cell: ({ getValue }) => getValue() ?? 'Proyecto',
  }),
  columnHelper.display({
    id: 'period',
    header: 'Periodo',
    size: 120,
    cell: ({ row }) => row.original.period?.code ?? '—',
  }),
  columnHelper.accessor('term_number', {
    header: 'Cua. al inscribirse',
    size: 140,
    cell: ({ getValue }) => (
      <span className="tabular-nums">{getValue() ?? '—'}</span>
    ),
  }),
  columnHelper.display({
    id: 'outside_plan',
    header: 'Plan',
    size: 120,
    cell: ({ row }) =>
      row.original.outside_plan ? (
        <Badge
          variant="outline"
          title={row.original.override_reason ?? undefined}
        >
          Fuera de plan
        </Badge>
      ) : (
        '—'
      ),
  }),
  columnHelper.accessor('status_label', {
    header: 'Estado',
    size: 120,
    cell: ({ getValue }) => <Badge variant="secondary">{getValue()}</Badge>,
  }),
];
