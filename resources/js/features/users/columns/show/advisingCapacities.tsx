import { createDataTableColumnHelper } from '@/shared/components/dataTable';
import { Badge } from '@/shared/components/ui';
import type { AdvisingCapacityRow } from '../../types/show';

const columnHelper = createDataTableColumnHelper<AdvisingCapacityRow>();

export const createAdvisingCapacitiesColumns = () => [
  columnHelper.accessor('project_type', {
    header: 'Tipo',
    size: 160,
    cell: ({ getValue }) => getValue() ?? 'Proyecto',
  }),
  columnHelper.display({
    id: 'period',
    header: 'Periodo',
    size: 120,
    cell: ({ row }) => row.original.period?.code ?? '—',
  }),
  columnHelper.display({
    id: 'load',
    header: 'Carga',
    size: 100,
    cell: ({ row }) => {
      const max = row.original.max_projects;

      return (
        <span className="tabular-nums">
          {row.original.assigned_count}
          {max != null && max > 0 ? ` / ${max}` : ''}
        </span>
      );
    },
  }),
  columnHelper.display({
    id: 'saturation',
    header: 'Ocupación',
    size: 160,
    cell: ({ row }) => {
      const max = row.original.max_projects ?? 0;
      if (max <= 0) {
        return '—';
      }

      const pct = Math.min(
        100,
        Math.round((row.original.assigned_count / max) * 100),
      );

      return (
        <div className="flex items-center gap-2">
          <div className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="shrink-0 tabular-nums text-muted-foreground">
            {pct}%
          </span>
        </div>
      );
    },
  }),
  columnHelper.accessor('is_available', {
    header: 'Disponible',
    size: 120,
    cell: ({ getValue }) =>
      getValue() ? (
        'Sí'
      ) : (
        <Badge variant="outline">No disponible</Badge>
      ),
  }),
];
