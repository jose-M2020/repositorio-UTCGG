import {
  createDataTableColumnHelper,
  createSelectColumn,
} from '@/shared/components/dataTable';
import { Badge } from '@/shared/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/components/ui/tooltip';
import type { CohortPreviewRow } from '../types/api';
import {
  formatTermTransition,
  getActionLabel,
  getRowStatus,
  STATUS_LABELS,
} from '../utils/actionLabels';

const columnHelper = createDataTableColumnHelper<CohortPreviewRow>();

const STATUS_BADGE_VARIANT: Record<
  ReturnType<typeof getRowStatus>,
  'default' | 'secondary' | 'outline' | 'destructive'
> = {
  will_update: 'default',
  needs_decision: 'destructive',
  skipped: 'secondary',
};

export const createPreviewRowsColumns = () =>
  columnHelper.columns([
    createSelectColumn<CohortPreviewRow>({ selectAll: 'page' }),
    columnHelper.accessor('full_name', {
      id: 'student',
      header: 'Alumno',
      enableColumnFilter: true,
      filterFn: (row, _columnId, filterValue) => {
        const query =
          typeof filterValue === 'object' &&
          filterValue !== null &&
          'search' in filterValue
            ? String(
                (filterValue as { search?: unknown }).search ?? '',
              ).trim()
            : String(filterValue ?? '').trim();

        if (!query) {
          return true;
        }

        const normalized = query.toLowerCase();
        const haystack = [
          row.original.full_name,
          row.original.student_number ?? '',
        ]
          .join(' ')
          .toLowerCase();

        return haystack.includes(normalized);
      },
      meta: {
        filter: {
          search: {
            placeholder: 'Buscar por nombre o matrícula…',
            ariaLabel: 'Buscar alumno por nombre o matrícula',
            clearAriaLabel: 'Limpiar búsqueda de alumno',
          },
        },
      },
      cell: ({ row }) => {
        const { full_name, student_number } = row.original;
        return (
          <div className="min-w-0">
            <p className="truncate font-medium text-slate-900 dark:text-slate-100">
              {full_name}
            </p>
            {student_number ? (
              <p className="truncate text-xs text-slate-500">{student_number}</p>
            ) : null}
          </div>
        );
      },
    }),
    columnHelper.display({
      id: 'term',
      header: 'Cuatrimestre',
      cell: ({ row }) =>
        formatTermTransition(row.original.current_term, row.original.to_term),
    }),
    columnHelper.accessor('action', {
      id: 'action',
      header: 'Acción',
      cell: ({ row }) =>
        getActionLabel(row.original.action, row.original.to_term),
    }),
    columnHelper.accessor('at_stage_boundary', {
      id: 'stage_boundary',
      header: 'Límite de etapa',
      enableColumnFilter: true,
      filterFn: (row, _columnId, filterValue) => {
        const values = filterValue as string[] | undefined;
        if (!values?.length) {
          return true;
        }
        const key = row.original.at_stage_boundary ? 'yes' : 'no';
        return values.includes(key);
      },
      meta: {
        filter: {
          label: 'Límite de etapa',
          multiple: true,
          items: [
            { text: 'Sí', value: 'yes' },
            { text: 'No', value: 'no' },
          ],
        },
      },
      cell: ({ row }) => {
        if (!row.original.at_stage_boundary) {
          return <span className="text-slate-400">—</span>;
        }

        return (
          <Tooltip>
            <TooltipTrigger
              render={
                <Badge variant="outline" className="cursor-help">
                  Límite
                </Badge>
              }
            />
            <TooltipContent className="max-w-xs text-xs">
              Está en el último cuatrimestre de su etapa. Debes elegir si
              continúa al siguiente o cierra la etapa.
            </TooltipContent>
          </Tooltip>
        );
      },
    }),
    columnHelper.display({
      id: 'status',
      header: 'Estado',
      enableColumnFilter: true,
      filterFn: (row, _columnId, filterValue) => {
        const values = filterValue as string[] | undefined;
        if (!values?.length) {
          return true;
        }
        return values.includes(getRowStatus(row.original));
      },
      meta: {
        filter: {
          label: 'Estado',
          multiple: true,
          items: [
            { text: STATUS_LABELS.will_update, value: 'will_update' },
            { text: STATUS_LABELS.needs_decision, value: 'needs_decision' },
            { text: STATUS_LABELS.skipped, value: 'skipped' },
          ],
        },
      },
      cell: ({ row }) => {
        const status = getRowStatus(row.original);
        return (
          <Badge variant={STATUS_BADGE_VARIANT[status]}>
            {STATUS_LABELS[status]}
          </Badge>
        );
      },
    }),
  ]);
