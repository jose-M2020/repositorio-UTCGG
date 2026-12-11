import { Link } from '@inertiajs/react';
import { ArrowRight, Info, Layers } from 'lucide-react';
import { run as cohortAdvanceRun } from '@/routes/academic/cohort-advance';
import { createDataTableColumnHelper } from '@/shared/components/dataTable';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/components/ui/tooltip';
import { OVERVIEW_STATUS_BADGES } from '../constants/cohortOverview';
import { formatTermOrdinal } from '../utils/actionLabels';
import {
  OVERVIEW_STATUS_LABELS,
  type CohortOverviewGroupBy,
  type CohortOverviewRow,
} from '../utils/cohortOverview';

const columnHelper = createDataTableColumnHelper<CohortOverviewRow>();

const buildRunUrlForRow = (row: CohortOverviewRow): string => {
  const query: Record<string, string | number> = {};
  if (row.careerId !== null) {
    query.career_id = row.careerId;
  }
  if (row.entryPeriodId !== null) {
    query.entry_period_id = row.entryPeriodId;
  }
  return cohortAdvanceRun.url({ query });
};

type CohortOverviewColumnsOptions = {
  groupBy: CohortOverviewGroupBy;
  canAdvance: boolean;
  canImport: boolean;
  onDrillDown: (row: CohortOverviewRow) => void;
};

export const createCohortOverviewColumns = ({
  groupBy,
  canAdvance,
  canImport,
  onDrillDown,
}: CohortOverviewColumnsOptions) =>
  columnHelper.columns([
    columnHelper.accessor('title', {
      id: 'group',
      header: 'Grupo',
      size: 280,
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
        const haystack = [row.original.title, row.original.subtitle ?? '']
          .join(' ')
          .toLowerCase();

        return haystack.includes(normalized);
      },
      meta: {
        filter: {
          search: {
            placeholder: 'Buscar carrera o generación…',
            ariaLabel: 'Buscar grupo por carrera o generación',
            clearAriaLabel: 'Limpiar búsqueda de grupo',
          },
        },
      },
      cell: ({ row }) => (
        <div className="min-w-0">
          <p className="truncate font-medium text-foreground">
            {row.original.title}
          </p>
          {row.original.subtitle ? (
            <p className="truncate text-xs text-muted-foreground">
              {row.original.subtitle}
            </p>
          ) : null}
        </div>
      ),
    }),
    columnHelper.accessor('totalStudents', {
      id: 'students',
      header: 'Alumnos',
      size: 88,
      cell: ({ row }) => (
        <span className="font-medium tabular-nums">
          {row.original.totalStudents}
        </span>
      ),
    }),
    ...(groupBy === 'career_generation'
      ? [
          columnHelper.accessor('termBreakdown', {
            id: 'terms',
            header: 'Cuatrimestres',
            size: 160,
            cell: ({ row }) => {
              const { terms, termBreakdown } = row.original;
              if (terms.length === 0) {
                return <span className="text-sm text-muted-foreground">—</span>;
              }

              if (terms.length === 1) {
                return (
                  <span className="text-sm font-medium text-foreground">
                    {formatTermOrdinal(terms[0].term)}
                  </span>
                );
              }

              const detail = terms
                .map(
                  ({ term, count }) =>
                    `${count} ${count === 1 ? 'alumno' : 'alumnos'} en ${formatTermOrdinal(term)}`,
                )
                .join(' · ');

              return (
                <div className="inline-flex items-center gap-1.5 text-sm text-foreground">
                  <span className="font-medium">{termBreakdown}</span>
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <button
                          type="button"
                          aria-label="Ver detalle de cuatrimestres"
                          className="inline-flex text-muted-foreground hover:text-foreground"
                        >
                          <Info className="size-3.5" aria-hidden="true" />
                        </button>
                      }
                    />
                    <TooltipContent className="max-w-xs text-xs">
                      <p className="font-medium">
                        Hay alumnos en distintos cuatrimestres (irregulares o
                        rezagados):
                      </p>
                      <p className="mt-1 opacity-90">{detail}</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
              );
            },
          }),
        ]
      : []),
    columnHelper.accessor('anchorLabel', {
      id: 'anchor',
      header: 'Periodo actual',
      size: 210,
      cell: ({ row }) => {
        const { anchors } = row.original;
        if (anchors.length === 0) {
          return (
            <span className="text-sm text-muted-foreground">Sin periodo</span>
          );
        }

        if (anchors.length === 1) {
          return (
            <span className="block whitespace-normal text-sm leading-snug text-foreground">
              {anchors[0].label}
            </span>
          );
        }

        return (
          <ul className="space-y-1 text-sm leading-snug">
            {anchors.map((anchor) => (
              <li
                key={anchor.label}
                className="whitespace-normal text-foreground"
              >
                {anchor.label}
              </li>
            ))}
          </ul>
        );
      },
    }),
    columnHelper.accessor('status', {
      id: 'status',
      header: 'Estado',
      size: 190,
      enableColumnFilter: true,
      filterFn: (row, _columnId, filterValue) => {
        const values = filterValue as string[] | undefined;
        if (!values?.length) {
          return true;
        }
        return values.includes(row.original.status);
      },
      meta: {
        filter: {
          label: 'Estado',
          multiple: true,
          items: [
            { text: OVERVIEW_STATUS_LABELS.behind, value: 'behind' },
            { text: OVERVIEW_STATUS_LABELS.partial, value: 'partial' },
            { text: OVERVIEW_STATUS_LABELS.pending, value: 'pending' },
            { text: OVERVIEW_STATUS_LABELS.up_to_date, value: 'up_to_date' },
            { text: OVERVIEW_STATUS_LABELS.no_anchor, value: 'no_anchor' },
          ],
        },
      },
      cell: ({ row }) => {
        const badge = OVERVIEW_STATUS_BADGES[row.original.status];
        return (
          <Badge variant={badge.variant} className={badge.className}>
            {row.original.status === 'partial'
              ? `${OVERVIEW_STATUS_LABELS.partial} · ${row.original.pendingStudents} pendientes`
              : OVERVIEW_STATUS_LABELS[row.original.status]}
          </Badge>
        );
      },
    }),
    columnHelper.display({
      id: 'actions',
      header: 'Acción',
      size: 170,
      meta: {
        headerClassName: 'text-right',
        cellClassName: 'text-right',
      },
      cell: ({ row }) => {
        const item = row.original;
        return (
          <div className="inline-flex items-center justify-end gap-1.5">
            {item.status === 'partial' && groupBy !== 'career_generation' ? (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => onDrillDown(item)}
              >
                <Layers className="size-3.5" aria-hidden="true" />
                Desglosar
              </Button>
            ) : null}
            {item.status === 'no_anchor' && canImport ? (
              <Button
                size="sm"
                variant="outline"
                render={
                  <Link
                    href={cohortAdvanceRun.url({
                      query: { tab: 'import' },
                    })}
                  />
                }
              >
                CSV
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Button>
            ) : canAdvance &&
              (item.status === 'pending' ||
                item.status === 'partial' ||
                item.status === 'behind') ? (
              <Button
                size="sm"
                variant="outline"
                render={<Link href={buildRunUrlForRow(item)} />}
              >
                Avanzar
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Button>
            ) : (
              <span className="text-xs text-muted-foreground">—</span>
            )}
          </div>
        );
      },
    }),
  ]);
