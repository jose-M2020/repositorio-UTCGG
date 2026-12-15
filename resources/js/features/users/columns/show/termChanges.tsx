import { createDataTableColumnHelper } from '@/shared/components/dataTable';
import type { TermChangeRow } from '../../types/show';

const columnHelper = createDataTableColumnHelper<TermChangeRow>();

export const createTermChangesColumns = () => [
  columnHelper.accessor('created_at', {
    header: 'Fecha',
    size: 140,
    cell: ({ getValue }) => getValue() ?? '—',
  }),
  columnHelper.display({
    id: 'term_range',
    header: 'Cuatrimestre',
    size: 120,
    cell: ({ row }) => (
      <span className="tabular-nums">
        {row.original.from_term ?? '—'} → {row.original.to_term ?? '—'}
      </span>
    ),
  }),
  columnHelper.display({
    id: 'period',
    header: 'Periodo',
    size: 120,
    cell: ({ row }) => row.original.period?.code ?? '—',
  }),
  columnHelper.accessor('reason_label', {
    header: 'Motivo',
    size: 160,
  }),
  columnHelper.accessor('changed_by', {
    header: 'Quién',
    size: 160,
    cell: ({ getValue }) => getValue() ?? '—',
  }),
];
