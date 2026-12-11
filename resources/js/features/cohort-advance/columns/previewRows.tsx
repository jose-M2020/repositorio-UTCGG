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
import type { CohortAdvanceCareerOption } from '../types';
import type { CohortPreviewRow } from '../types/api';
import {
  formatTermTransition,
  getActionLabel,
  getRowStatus,
  STATUS_BADGE_PROPS,
  STATUS_LABELS,
} from '../utils/actionLabels';

const columnHelper = createDataTableColumnHelper<CohortPreviewRow>();

type PreviewRowsColumnsOptions = {
  careers?: CohortAdvanceCareerOption[];
};

export const createPreviewRowsColumns = (
  options: PreviewRowsColumnsOptions = {},
) => {
  const careerFilterItems = (options.careers ?? []).map((career) => ({
    text: `${career.code} — ${career.name}`,
    value: career.code,
  }));

  return columnHelper.columns([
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
    columnHelper.accessor((row) => row.career_code ?? row.career_name ?? '', {
      id: 'career',
      header: 'Carrera',
      filterFn: (row, _columnId, filterValue) => {
        const values = filterValue as string[] | undefined;
        if (!values?.length) {
          return true;
        }
        const code = row.original.career_code;
        return code !== null && code !== undefined && values.includes(code);
      },
      enableColumnFilter: careerFilterItems.length > 0,
      meta:
        careerFilterItems.length > 0
          ? {
              filter: {
                label: 'Carrera',
                multiple: true,
                items: careerFilterItems,
              },
            }
          : undefined,
      cell: ({ row }) => {
        const { career_code, career_name } = row.original;
        if (!career_code && !career_name) {
          return <span className="text-slate-400">—</span>;
        }

        return (
          <div className="min-w-0">
            <p className="truncate font-medium text-slate-900 dark:text-slate-100">
              {career_code ?? '—'}
            </p>
            {career_name ? (
              <p className="truncate text-xs text-slate-500">{career_name}</p>
            ) : null}
          </div>
        );
      },
    }),
    columnHelper.display({
      id: 'term',
      header: 'Cuatrimestre',
      cell: ({ row }) => {
        const { current_term, to_term, action } = row.original;
        const showSubtitle = action !== 'advance_term';

        return (
          <div className="min-w-0">
            <p className="truncate font-medium text-slate-900 dark:text-slate-100">
              {formatTermTransition(current_term, to_term)}
            </p>
            {showSubtitle ? (
              <p className="truncate text-xs text-slate-500">
                {getActionLabel(action, to_term)}
              </p>
            ) : null}
          </div>
        );
      },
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
        const badge = STATUS_BADGE_PROPS[status];
        return (
          <Badge variant={badge.variant} className={badge.className}>
            {STATUS_LABELS[status]}
          </Badge>
        );
      },
    }),
  ]);
};
