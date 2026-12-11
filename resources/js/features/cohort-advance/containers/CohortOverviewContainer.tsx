import { Link } from '@inertiajs/react';
import { cn } from 'cn';
import { AlertTriangle, CalendarClock, FileUp, Play, X } from 'lucide-react';
import { useState } from 'react';
import { run as cohortAdvanceRun } from '@/routes/academic/cohort-advance';
import { DataTable } from '@/shared/components/dataTable';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { createCohortOverviewColumns } from '../columns/cohortOverview';
import { OVERVIEW_STATUS_BADGES } from '../constants/cohortOverview';
import type { CohortStatusOverview } from '../types/api';
import {
  buildCohortOverviewRows,
  type CohortOverviewGroupBy,
  type CohortOverviewRow,
} from '../utils/cohortOverview';

type CohortOverviewContainerProps = {
  overview: CohortStatusOverview;
  canAdvance: boolean;
  canImport: boolean;
};

const GROUP_OPTIONS: Array<{ value: CohortOverviewGroupBy; label: string }> = [
  { value: 'career', label: 'Por carrera' },
  { value: 'generation', label: 'Por generación' },
  { value: 'career_generation', label: 'Carrera y generación' },
];

export const CohortOverviewContainer = ({
  overview,
  canAdvance,
  canImport,
}: CohortOverviewContainerProps) => {
  const [groupBy, setGroupBy] = useState<CohortOverviewGroupBy>('career');
  const [drillFilter, setDrillFilter] = useState<{
    careerId: number | null;
    entryPeriodId: number | null;
    label: string;
  } | null>(null);

  const allRows = buildCohortOverviewRows(overview, groupBy);
  const rows = drillFilter
    ? allRows.filter((row) => {
        if (
          drillFilter.careerId !== null &&
          row.careerId !== drillFilter.careerId
        ) {
          return false;
        }
        if (
          drillFilter.entryPeriodId !== null &&
          row.entryPeriodId !== drillFilter.entryPeriodId
        ) {
          return false;
        }
        return true;
      })
    : allRows;

  const pendingCount = allRows.filter(
    (row) =>
      row.status === 'pending' ||
      row.status === 'partial' ||
      row.status === 'behind',
  ).length;
  const upToDateCount = allRows.filter(
    (row) => row.status === 'up_to_date',
  ).length;

  const handleGroupByChange = (next: CohortOverviewGroupBy) => {
    setGroupBy(next);
    setDrillFilter(null);
  };

  const handleDrillDown = (row: CohortOverviewRow) => {
    setGroupBy('career_generation');
    setDrillFilter({
      careerId: row.careerId,
      entryPeriodId: row.entryPeriodId,
      label: row.title,
    });
  };

  const columns = createCohortOverviewColumns({
    groupBy,
    canAdvance,
    canImport,
    onDrillDown: handleDrillDown,
  });

  const refPeriod = overview.reference_period;

  return (
    <main className="page-container space-y-6">
      <header className="flex flex-col gap-4 border-b border-border pb-6 md:flex-row md:items-end md:justify-between">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            Administración
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground text-balance">
            Avance de cohorte
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground text-pretty">
            Revisa en qué periodo escolar y cuatrimestre se encuentran tus
            cohortes respecto a hoy antes de ejecutar el avance masivo.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canImport ? (
            <Button
              variant="outline"
              render={
                <Link
                  href={cohortAdvanceRun.url({ query: { tab: 'import' } })}
                />
              }
            >
              <FileUp className="size-4" aria-hidden="true" />
              Importar CSV
            </Button>
          ) : null}
          {canAdvance ? (
            <Button render={<Link href={cohortAdvanceRun.url()} />}>
              <Play className="size-4" aria-hidden="true" />
              Iniciar avance
            </Button>
          ) : null}
        </div>
      </header>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card p-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <CalendarClock className="size-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted-foreground">
              Periodo de referencia ({overview.today})
            </p>
            {refPeriod ? (
              <p className="text-sm font-semibold text-foreground">
                {refPeriod.name}
                {refPeriod.matched_by === 'current_status' ? (
                  <span className="ml-2 text-xs font-normal text-muted-foreground">
                    (marcado como actual)
                  </span>
                ) : null}
              </p>
            ) : (
              <p className="text-sm font-semibold text-amber-700 dark:text-amber-300">
                No hay periodo escolar registrado para hoy
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Badge
            variant={OVERVIEW_STATUS_BADGES.pending.variant}
            className={cn(
              'gap-1.5 px-2.5 py-1',
              OVERVIEW_STATUS_BADGES.pending.className,
            )}
          >
            <span className="font-semibold tabular-nums">{pendingCount}</span>
            pendientes
          </Badge>
          <Badge
            variant={OVERVIEW_STATUS_BADGES.up_to_date.variant}
            className={cn(
              'gap-1.5 px-2.5 py-1',
              OVERVIEW_STATUS_BADGES.up_to_date.className,
            )}
          >
            <span className="font-semibold tabular-nums">{upToDateCount}</span>
            al día
          </Badge>
          {overview.without_anchor_total > 0 ? (
            <Badge
              variant={OVERVIEW_STATUS_BADGES.no_anchor.variant}
              className={cn(
                'gap-1.5 px-2.5 py-1',
                OVERVIEW_STATUS_BADGES.no_anchor.className,
              )}
            >
              <span className="font-semibold tabular-nums">
                {overview.without_anchor_total}
              </span>
              sin periodo asignado
            </Badge>
          ) : null}
        </div>
      </section>

      {!refPeriod ? (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>
            La fecha de hoy no coincide con ningún periodo escolar ni hay uno
            marcado como actual. Crea o marca el periodo vigente en{' '}
            <Link
              href="/academic/periods"
              className="font-medium underline underline-offset-2"
            >
              Periodos escolares
            </Link>{' '}
            para detectar cohortes pendientes.
          </p>
        </div>
      ) : null}

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h2 className="text-base font-semibold text-foreground">
              Estado de cohortes activas
            </h2>
            <p className="text-xs text-muted-foreground">
              Agrupa por carrera o generación para identificar qué grupos están
              pendientes de avanzar.
            </p>
          </div>

          <Tabs
            value={groupBy}
            onValueChange={(value) => {
              if (
                value === 'career' ||
                value === 'generation' ||
                value === 'career_generation'
              ) {
                handleGroupByChange(value);
              }
            }}
          >
            <TabsList
              aria-label="Agrupar tabla de cohortes"
              className="h-auto gap-1 border border-border bg-card p-1 shadow-xs"
            >
              {GROUP_OPTIONS.map((option) => (
                <TabsTrigger
                  key={option.value}
                  value={option.value}
                  className="px-3 py-1.5 text-xs data-active:bg-primary/15 data-active:font-semibold data-active:text-primary data-active:ring-1 data-active:ring-primary/30 dark:data-active:bg-primary/20 dark:data-active:text-primary"
                >
                  {option.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        {drillFilter ? (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>Desglose de:</span>
            <Badge variant="secondary" className="gap-1.5 pr-1">
              {drillFilter.label}
              <button
                type="button"
                onClick={() => setDrillFilter(null)}
                aria-label="Quitar filtro de desglose"
                className="rounded-sm p-0.5 hover:bg-muted-foreground/20"
              >
                <X className="size-3" aria-hidden="true" />
              </button>
            </Badge>
          </div>
        ) : null}

        <DataTable<CohortOverviewRow>
          columns={columns}
          data={rows}
          emptyText="No hay alumnos activos registrados en tu alcance."
          tableOptions={{
            getRowId: (row) => row.key,
          }}
        />
      </section>
    </main>
  );
};
