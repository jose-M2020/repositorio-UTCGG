import {
  createDataTableColumnHelper,
  createSelectColumn,
} from '@/shared/components/dataTable';
import { SelectField } from '@/shared/components/form';
import { Badge } from '@/shared/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/components/ui/tooltip';
import { BOUNDARY_DECISION_ITEMS } from '../constants/boundaryDecisions';
import type {
  CohortAdvanceCareerOption,
  StageBoundaryDecision,
} from '../types';
import type { CohortPreviewRow } from '../types/api';
import {
  formatTermTransition,
  getActionLabel,
  getRowStatus,
  STATUS_BADGE_PROPS,
  STATUS_LABELS,
} from '../utils/actionLabels';
import { formatStageBoundaryLabel } from '../utils/stageLabels';

const columnHelper = createDataTableColumnHelper<CohortPreviewRow>();

type PreviewRowsColumnsOptions = {
  careers?: CohortAdvanceCareerOption[];
  boundaryDecisions?: Record<number, StageBoundaryDecision>;
  onBoundaryDecisionChange?: (
    studentProfileId: number,
    decision: StageBoundaryDecision | null,
  ) => void;
};

export const createPreviewRowsColumns = (
  options: PreviewRowsColumnsOptions = {},
) => {
  const {
    careers = [],
    boundaryDecisions = {},
    onBoundaryDecisionChange,
  } = options;

  const careerFilterItems = careers.map((career) => ({
    text: `${career.code} — ${career.name}`,
    value: career.code,
  }));

  return columnHelper.columns([
    createSelectColumn<CohortPreviewRow>({
      selectAll: 'page',
      size: 40,
      minSize: 40,
      maxSize: 40,
    }),
    columnHelper.accessor('full_name', {
      id: 'student',
      header: 'Alumno',
      size: 220,
      minSize: 160,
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
    columnHelper.accessor((row) => row.generation ?? '', {
      id: 'generation',
      header: 'Generación',
      size: 110,
      minSize: 90,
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

        return (row.original.generation ?? '')
          .toLowerCase()
          .includes(query.toLowerCase());
      },
      meta: {
        filter: {
          search: {
            placeholder: 'Buscar generación…',
            ariaLabel: 'Buscar por generación',
            clearAriaLabel: 'Limpiar búsqueda de generación',
          },
        },
      },
      cell: ({ row }) => {
        const generation = row.original.generation;
        if (!generation) {
          return <span className="text-slate-400">—</span>;
        }

        return (
          <span className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
            {generation}
          </span>
        );
      },
    }),
    columnHelper.accessor((row) => row.career_code ?? row.career_name ?? '', {
      id: 'career',
      header: 'Carrera',
      size: 180,
      minSize: 120,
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
      size: 140,
      minSize: 110,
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
      header: 'Etapa',
      size: 220,
      minSize: 160,
      enableColumnFilter: true,
      filterFn: (row, _columnId, filterValue) => {
        const values = filterValue as string[] | undefined;
        if (!values?.length) {
          return true;
        }
        const key = row.original.at_stage_boundary ? 'ending' : 'in_progress';
        return values.includes(key);
      },
      meta: {
        filter: {
          label: 'Etapa',
          multiple: true,
          items: [
            { text: 'Fin de etapa', value: 'ending' },
            { text: 'En curso', value: 'in_progress' },
          ],
        },
      },
      cell: ({ row }) => {
        const {
          student_profile_id,
          full_name,
          at_stage_boundary,
          stage_name,
          stage_code,
        } = row.original;
        const stageLabel = formatStageBoundaryLabel(stage_name, stage_code);
        const needsDecision = getRowStatus(row.original) === 'needs_decision';

        if (!at_stage_boundary) {
          if (!stageLabel) {
            return <span className="text-slate-400">—</span>;
          }

          return (
            <div className="min-w-0">
              <p className="truncate text-sm text-slate-700 dark:text-slate-200">
                {stageLabel}
              </p>
              <p className="truncate text-xs text-slate-500">En curso</p>
            </div>
          );
        }

        return (
          <div className="flex min-w-0 flex-col gap-1.5">
            <Tooltip>
              <TooltipTrigger
                render={
                  <Badge
                    variant="outline"
                    className="w-fit max-w-full cursor-help truncate"
                  >
                    Fin de {stageLabel ?? 'etapa'}
                  </Badge>
                }
              />
              <TooltipContent className="max-w-xs text-xs">
                Está en el último cuatrimestre de {stageLabel ?? 'su etapa'}.
                Elige si continúa al siguiente o cierra / egresa esta etapa.
              </TooltipContent>
            </Tooltip>
            {needsDecision && onBoundaryDecisionChange ? (
              <SelectField
                id={`boundary-decision-${student_profile_id}`}
                label="Decisión de etapa"
                hideLabel
                options={BOUNDARY_DECISION_ITEMS}
                value={boundaryDecisions[student_profile_id] ?? null}
                onValueChange={(value) =>
                  onBoundaryDecisionChange(
                    student_profile_id,
                    value as StageBoundaryDecision | null,
                  )
                }
                placeholder="Elegir decisión"
                triggerClassName="h-8"
                aria-label={`Decisión para ${full_name}`}
              />
            ) : null}
          </div>
        );
      },
    }),
    columnHelper.display({
      id: 'status',
      header: 'Estado',
      size: 130,
      minSize: 110,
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
