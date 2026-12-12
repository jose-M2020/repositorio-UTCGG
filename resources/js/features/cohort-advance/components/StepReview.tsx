import type { OnChangeFn, RowSelectionState } from '@tanstack/react-table';
import { Link } from '@inertiajs/react';
import { Alert, AlertDescription, AlertTitle } from '@/shared/components/ui/alert';
import { Button } from '@/shared/components/ui/button';
import { AlertTriangle, Info } from 'lucide-react';
import type { CohortPreviewResult, CohortPreviewRow } from '../types/api';
import type {
  CohortAdvanceCareerOption,
  StageBoundaryDecision,
} from '../types';
import { getRowStatus } from '../utils/actionLabels';
import { downloadExcludedStudentsCsv } from '../utils/exportExcludedCsv';
import {
  eligibleCount,
  selectedEligibleCount,
} from '../utils/reviewStats';
import { StickyActionBar } from './StickyActionBar';
import { StudentReviewList } from './StudentReviewList';
import { StudentReviewTable } from './StudentReviewTable';

type StepReviewProps = {
  preview: CohortPreviewResult;
  careers: CohortAdvanceCareerOption[];
  destinationPeriodCode: string;
  rowSelection: RowSelectionState;
  boundaryDecisions: Record<number, StageBoundaryDecision>;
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
  careers,
  destinationPeriodCode,
  rowSelection,
  boundaryDecisions,
  onRowSelectionChange,
  onBoundaryDecisionChange,
  onBack,
  onContinue,
}: StepReviewProps) => {
  const rows = preview.rows;

  const selectedCount = selectedEligibleCount(rows, rowSelection);
  const totalEligible = eligibleCount(rows);

  const needsDecisionCount = rows.filter(
    (row) => getRowStatus(row) === 'needs_decision',
  ).length;

  const selectedNeedsDecisionWithoutChoice = rows.filter((row) => {
    if (getRowStatus(row) !== 'needs_decision') {
      return false;
    }

    return (
      rowSelection[String(row.student_profile_id)] &&
      !boundaryDecisions[row.student_profile_id]
    );
  });

  const deselectedCount = rows.filter((row) =>
    isSelectableButUnchecked(row, rowSelection),
  ).length;

  const canContinue =
    selectedCount > 0 && selectedNeedsDecisionWithoutChoice.length === 0;

  const handleExportExcluded = () => {
    const deselectedEligible = rows.filter((row) =>
      isSelectableButUnchecked(row, rowSelection),
    );
    downloadExcludedStudentsCsv(deselectedEligible, destinationPeriodCode);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h2
            tabIndex={-1}
            className="text-xl font-semibold tracking-tight text-foreground outline-none"
          >
            Revisar alumnos
          </h2>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Desmarca a quienes quieras excluir. Los que requieren decisión no se
            aplican hasta que elijas una opción en la fila.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          className="h-10 shrink-0"
          disabled={
            rows.filter((row) =>
              isSelectableButUnchecked(row, rowSelection),
            ).length === 0
          }
          onClick={handleExportExcluded}
        >
          Exportar excluidos a CSV
        </Button>
      </div>

      {preview.without_anchor > 0 ? (
        <Alert>
          <Info />
          <AlertTitle>
            {preview.without_anchor} alumnos sin cuatrimestre o periodo
          </AlertTitle>
          <AlertDescription>
            No entran en este avance. Puedes tratarlos en{' '}
            <Link
              href="/academic/cohort-advance/run?tab=import"
              className="font-medium underline underline-offset-2"
            >
              Por archivo (CSV)
            </Link>
            .
          </AlertDescription>
        </Alert>
      ) : null}

      {needsDecisionCount > 0 ? (
        <Alert className="border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100 *:data-[slot=alert-description]:text-amber-900/80 dark:*:data-[slot=alert-description]:text-amber-100/80">
          <AlertTriangle />
          <AlertTitle>
            {needsDecisionCount} alumnos requieren tu decisión
          </AlertTitle>
          <AlertDescription>
            Están al final de su etapa (TSU, Ingeniería, etc.). Elige en cada
            fila si continúan o la cierran.
          </AlertDescription>
        </Alert>
      ) : null}

      {rows.length === 0 ? (
        <div className="space-y-3 rounded-xl border border-dashed border-border px-4 py-8 text-sm text-muted-foreground">
          <p>Ningún alumno cumple las condiciones de este avance.</p>
          <p>
            Revisa el alcance de carreras o usa{' '}
            <Link
              href="/academic/cohort-advance/run?tab=import"
              className="underline underline-offset-2"
            >
              Por archivo (CSV)
            </Link>
            .
          </p>
        </div>
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-xl border border-border bg-card shadow-sm md:block">
            <StudentReviewTable
              rows={rows}
              careers={careers}
              rowSelection={rowSelection}
              boundaryDecisions={boundaryDecisions}
              onRowSelectionChange={onRowSelectionChange}
              onBoundaryDecisionChange={onBoundaryDecisionChange}
            />
          </div>
          <StudentReviewList
            rows={rows}
            rowSelection={rowSelection}
            boundaryDecisions={boundaryDecisions}
            onRowSelectionChange={onRowSelectionChange}
            onBoundaryDecisionChange={onBoundaryDecisionChange}
          />
        </>
      )}

      <StickyActionBar
        summary={
          <>
            Se aplicarán{' '}
            <span className="font-semibold text-foreground">
              {selectedCount}
            </span>{' '}
            de {totalEligible}
            {deselectedCount > 0 ? ` · ${deselectedCount} excluidos` : null}
          </>
        }
      >
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="h-10"
          onClick={onBack}
        >
          ← Atrás
        </Button>
        <Button
          type="button"
          size="lg"
          className="h-10"
          disabled={!canContinue}
          onClick={onContinue}
        >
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
