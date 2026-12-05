import type { OnChangeFn, RowSelectionState } from '@tanstack/react-table';
import { Link } from '@inertiajs/react';
import { Alert, AlertDescription, AlertTitle } from '@/shared/components/ui/alert';
import { Button } from '@/shared/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';
import { AlertTriangle } from 'lucide-react';
import type { CohortPreviewResult, CohortPreviewRow } from '../types/api';
import type { StageBoundaryDecision } from '../types';
import { getRowStatus } from '../utils/actionLabels';
import { downloadExcludedStudentsCsv } from '../utils/exportExcludedCsv';
import {
  computeReviewStats,
  eligibleCount,
  filterRowsByStatus,
  selectedEligibleCount,
  type ReviewStatusFilter,
} from '../utils/reviewStats';
import { ReviewSummaryStats } from './ReviewSummaryStats';
import { StickyActionBar } from './StickyActionBar';
import { StudentReviewList } from './StudentReviewList';
import { StudentReviewTable } from './StudentReviewTable';

type StepReviewProps = {
  preview: CohortPreviewResult;
  destinationPeriodCode: string;
  statusFilter: ReviewStatusFilter;
  rowSelection: RowSelectionState;
  boundaryDecisions: Record<number, StageBoundaryDecision>;
  onStatusFilterChange: (filter: ReviewStatusFilter) => void;
  onRowSelectionChange: OnChangeFn<RowSelectionState>;
  onBoundaryDecisionChange: (
    studentProfileId: number,
    decision: StageBoundaryDecision | null,
  ) => void;
  onBack: () => void;
  onContinue: () => void;
};

export const StepReview = ({
  preview,
  destinationPeriodCode,
  statusFilter,
  rowSelection,
  boundaryDecisions,
  onStatusFilterChange,
  onRowSelectionChange,
  onBoundaryDecisionChange,
  onBack,
  onContinue,
}: StepReviewProps) => {
  const stats = computeReviewStats(preview);
  const visibleRows =
    statusFilter === 'without_anchor'
      ? []
      : filterRowsByStatus(preview.rows, statusFilter);

  const selectedCount = selectedEligibleCount(preview.rows, rowSelection);
  const totalEligible = eligibleCount(preview.rows);

  const needsDecisionRows = preview.rows.filter(
    (row) => getRowStatus(row) === 'needs_decision',
  );

  const selectedNeedsDecisionWithoutChoice = needsDecisionRows.filter(
    (row) =>
      rowSelection[String(row.student_profile_id)] &&
      !boundaryDecisions[row.student_profile_id],
  );

  const deselectedCount = preview.rows.filter((row) =>
    isSelectableButUnchecked(row, rowSelection),
  ).length;

  const canContinue =
    selectedCount > 0 && selectedNeedsDecisionWithoutChoice.length === 0;

  const handleExportExcluded = () => {
    const deselectedEligible = preview.rows.filter(
      (row) => isSelectableButUnchecked(row, rowSelection),
    );
    downloadExcludedStudentsCsv(deselectedEligible, destinationPeriodCode);
  };

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h2
          tabIndex={-1}
          className="text-lg font-semibold text-slate-900 outline-none dark:text-slate-100"
        >
          Revisar alumnos
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Desmarca a quienes quieras excluir. Los que requieren decisión no se
          aplican hasta que elijas una opción.
        </p>
      </div>

      <ReviewSummaryStats
        stats={stats}
        activeFilter={statusFilter}
        onFilterChange={onStatusFilterChange}
      />

      {statusFilter === 'without_anchor' ? (
        <p className="rounded-xl border border-dashed border-slate-300 px-4 py-6 text-sm text-slate-600 dark:border-slate-700 dark:text-slate-400">
          Hay {stats.withoutAnchor} alumnos activos sin cuatrimestre o periodo.
          No entran en este avance; puedes tratarlos en{' '}
          <Link href="/academic/cohort-advance?tab=import" className="underline">
            Por archivo (CSV)
          </Link>
          .
        </p>
      ) : null}

      {needsDecisionRows.length > 0 ? (
        <Alert>
          <AlertTriangle />
          <AlertTitle>
            {needsDecisionRows.length} alumnos requieren tu decisión
          </AlertTitle>
          <AlertDescription>
            Están en el límite de etapa. Selecciónalos y elige si continúan o
            cierran la etapa.
          </AlertDescription>
          <div className="col-span-full mt-3 space-y-2">
            {needsDecisionRows.map((row) => (
              <div
                key={row.student_profile_id}
                className="flex flex-col gap-2 rounded-lg border border-slate-200 p-3 sm:flex-row sm:items-center sm:justify-between dark:border-slate-700"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{row.full_name}</p>
                  <p className="text-xs text-slate-500">
                    {row.student_number ?? 'Sin matrícula'} · cua.{' '}
                    {row.current_term}
                  </p>
                </div>
                <Select
                  value={boundaryDecisions[row.student_profile_id] ?? null}
                  onValueChange={(value) =>
                    onBoundaryDecisionChange(
                      row.student_profile_id,
                      value as StageBoundaryDecision | null,
                    )
                  }
                >
                  <SelectTrigger
                    className="w-full sm:w-56"
                    aria-label={`Decisión para ${row.full_name}`}
                  >
                    <SelectValue placeholder="Elegir decisión" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="continue">Continuar al siguiente</SelectItem>
                    <SelectItem value="graduate_stage">
                      Cerrar / egresar etapa
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            ))}
          </div>
        </Alert>
      ) : null}

      {preview.rows.length === 0 ? (
        <div className="space-y-3 rounded-xl border border-dashed border-slate-300 px-4 py-8 text-sm text-slate-600 dark:border-slate-700 dark:text-slate-400">
          <p>Ningún alumno cumple las condiciones de este avance.</p>
          <p>
            Revisa el alcance de carreras o usa{' '}
            <Link
              href="/academic/cohort-advance?tab=import"
              className="underline"
            >
              Por archivo (CSV)
            </Link>
            .
          </p>
        </div>
      ) : statusFilter !== 'without_anchor' ? (
        <>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={
                preview.rows.filter((row) =>
                  isSelectableButUnchecked(row, rowSelection),
                ).length === 0
              }
              onClick={handleExportExcluded}
            >
              Exportar excluidos a CSV
            </Button>
          </div>

          <StudentReviewTable
            rows={visibleRows}
            rowSelection={rowSelection}
            onRowSelectionChange={onRowSelectionChange}
          />
          <StudentReviewList
            rows={visibleRows}
            rowSelection={rowSelection}
            onRowSelectionChange={onRowSelectionChange}
          />
        </>
      ) : null}

      <StickyActionBar
        summary={
          <>
            Se aplicarán{' '}
            <span className="font-medium text-slate-900 dark:text-slate-100">
              {selectedCount}
            </span>{' '}
            de {totalEligible}
            {deselectedCount > 0 ? ` · ${deselectedCount} excluidos` : null}
          </>
        }
      >
        <Button type="button" variant="outline" onClick={onBack}>
          ← Atrás
        </Button>
        <Button type="button" disabled={!canContinue} onClick={onContinue}>
          Continuar →
        </Button>
      </StickyActionBar>
    </div>
  );
};

const isSelectableButUnchecked = (
  row: CohortPreviewRow,
  rowSelection: RowSelectionState,
): boolean => {
  const status = getRowStatus(row);
  if (status !== 'will_update' && status !== 'needs_decision') {
    return false;
  }

  return !rowSelection[String(row.student_profile_id)];
};
