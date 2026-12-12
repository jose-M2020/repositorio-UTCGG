import { router, usePage } from '@inertiajs/react';
import type { RowSelectionState } from '@tanstack/react-table';
import { useEffect, useRef, useState } from 'react';
import { store as cohortAdvanceStore } from '@/routes/academic/cohort-advance';
import type {
  CohortAdvancePayload,
  CohortApplyResult,
  CohortPreviewResult,
} from '../types/api';
import type {
  CohortAdvanceCareerOption,
  CohortAdvanceEntryGenerationOption,
  CohortAdvanceMode,
  CohortAdvancePeriodOption,
  StageBoundaryDecision,
  WizardStep,
} from '../types';
import { resolveScopeMinAnchorSequence } from '../utils/destinationHints';
import {
  buildDefaultRowSelection,
  selectedEligibleCount,
} from '../utils/reviewStats';
import { isRowSelectable } from '../utils/actionLabels';
import { ResultSummary } from './ResultSummary';
import { StepConfigure } from './StepConfigure';
import { StepConfirm } from './StepConfirm';
import { StepReview } from './StepReview';
import { Stepper } from './Stepper';

type CohortAdvancePanelProps = {
  academicPeriods: CohortAdvancePeriodOption[];
  careers: CohortAdvanceCareerOption[];
  entryGenerations: CohortAdvanceEntryGenerationOption[];
  initialCareerIds?: number[];
  initialEntryPeriodIds?: number[];
};

type FlashProps = {
  flash?: {
    cohortPreview?: CohortPreviewResult;
    cohortResult?: CohortApplyResult;
    status?: string;
    error?: string;
  };
};

const readStepFromUrl = (): WizardStep => {
  const raw = new URL(window.location.href).searchParams.get('step');
  if (raw === '2' || raw === '3') {
    return Number(raw) as WizardStep;
  }
  return 1;
};

const writeStepToUrl = (step: WizardStep | null) => {
  const url = new URL(window.location.href);
  if (step === null) {
    url.searchParams.delete('step');
  } else {
    url.searchParams.set('step', String(step));
  }
  window.history.pushState({}, '', url);
};

export const CohortAdvancePanel = ({
  academicPeriods,
  careers,
  entryGenerations,
  initialCareerIds = [],
  initialEntryPeriodIds = [],
}: CohortAdvancePanelProps) => {
  const { flash } = usePage().props as FlashProps;
  const headingRef = useRef<HTMLDivElement>(null);

  const [step, setStep] = useState<WizardStep>(1);
  const [showResult, setShowResult] = useState(false);
  const [mode, setMode] = useState<CohortAdvanceMode>('advance');
  const [selectedCareers, setSelectedCareers] = useState<
    CohortAdvanceCareerOption[]
  >(() =>
    careers.filter((career) => initialCareerIds.includes(career.id)),
  );
  const [selectedEntryGenerations, setSelectedEntryGenerations] = useState<
    CohortAdvanceEntryGenerationOption[]
  >(() =>
    entryGenerations.filter((entry) =>
      initialEntryPeriodIds.includes(entry.id),
    ),
  );
  const [preview, setPreview] = useState<CohortPreviewResult | null>(null);
  const [result, setResult] = useState<CohortApplyResult | null>(null);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [boundaryDecisions, setBoundaryDecisions] = useState<
    Record<number, StageBoundaryDecision>
  >({});
  const [processing, setProcessing] = useState(false);
  const [configChangedNotice, setConfigChangedNotice] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);

  const selectedCareerIds = selectedCareers.map((career) => career.id);
  const visibleEntryGenerations =
    selectedCareerIds.length === 0
      ? entryGenerations
      : entryGenerations.filter((entry) =>
          entry.career_ids.some((careerId) =>
            selectedCareerIds.includes(careerId),
          ),
        );

  const scopeMinAnchorSequence = resolveScopeMinAnchorSequence(
    selectedEntryGenerations,
    visibleEntryGenerations,
  );
  const destination =
    scopeMinAnchorSequence !== null
      ? academicPeriods.find(
          (period) => period.sequence === scopeMinAnchorSequence + 1,
        )
      : undefined;
  const laggingPeriod =
    scopeMinAnchorSequence !== null
      ? academicPeriods.find(
          (period) => period.sequence === scopeMinAnchorSequence,
        )
      : undefined;
  const destinationId = destination ? String(destination.id) : '';

  useEffect(() => {
    const initial = readStepFromUrl();
    if (initial !== 1) {
      writeStepToUrl(1);
    }
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      const nextStep = readStepFromUrl();
      if ((nextStep === 2 || nextStep === 3) && !preview) {
        writeStepToUrl(1);
        setStep(1);
        setShowResult(false);
        return;
      }
      setShowResult(false);
      setStep(nextStep);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [preview]);

  useEffect(() => {
    headingRef.current
      ?.querySelector<HTMLElement>('h2')
      ?.focus({ preventScroll: true });
  }, [step, showResult]);

  const goToStep = (next: WizardStep) => {
    setShowResult(false);
    setStep(next);
    writeStepToUrl(next);
  };

  const discardPreview = (showNotice = false) => {
    setPreview(null);
    setResult(null);
    setRowSelection({});
    setBoundaryDecisions({});
    setShowResult(false);
    setConfigChangedNotice(showNotice);
    if (step !== 1) {
      goToStep(1);
    }
  };

  const handleModeChange = (value: CohortAdvanceMode) => {
    setMode(value);
    if (preview) {
      discardPreview(true);
    }
  };

  const handleCareersChange = (value: CohortAdvanceCareerOption[]) => {
    setSelectedCareers(value);
    const careerIds = value.map((career) => career.id);
    if (careerIds.length > 0) {
      setSelectedEntryGenerations((current) =>
        current.filter((entry) =>
          entry.career_ids.some((careerId) => careerIds.includes(careerId)),
        ),
      );
    }
    if (preview) {
      discardPreview(true);
    }
  };

  const handleEntryGenerationsChange = (
    value: CohortAdvanceEntryGenerationOption[],
  ) => {
    setSelectedEntryGenerations(value);
    if (preview) {
      discardPreview(true);
    }
  };

  const buildPayload = (previewFlag: boolean): CohortAdvancePayload => {
    const excludedStudentIds =
      preview && !previewFlag
        ? preview.rows
            .filter((row) => isRowSelectable(row))
            .filter((row) => !rowSelection[String(row.student_profile_id)])
            .map((row) => row.student_profile_id)
        : [];

    const decisions: Record<string, StageBoundaryDecision> = {};
    if (!previewFlag) {
      for (const [studentId, decision] of Object.entries(boundaryDecisions)) {
        if (rowSelection[String(studentId)]) {
          decisions[studentId] = decision;
        }
      }
    }

    return {
      destination_academic_period_id: Number(destinationId),
      mode,
      career_ids: selectedCareers.map((career) => career.id),
      entry_academic_period_ids: selectedEntryGenerations.map(
        (entry) => entry.id,
      ),
      preview: previewFlag ? 1 : 0,
      excluded_student_ids: excludedStudentIds,
      stage_boundary_decisions: decisions,
    };
  };

  const handleReview = () => {
    if (!destinationId) {
      return;
    }

    setProcessing(true);
    setRequestError(null);

    router.post(cohortAdvanceStore.url(), buildPayload(true), {
      preserveScroll: true,
      onSuccess: (page) => {
        const nextFlash = (page.props as FlashProps).flash;
        const nextPreview = nextFlash?.cohortPreview ?? null;
        if (!nextPreview) {
          setRequestError('No se recibió la vista previa. Inténtalo de nuevo.');
          return;
        }

        setPreview(nextPreview);
        setRowSelection(buildDefaultRowSelection(nextPreview.rows));
        setBoundaryDecisions({});
        setConfigChangedNotice(false);
        goToStep(2);
      },
      onError: () => {
        setRequestError('No se pudo calcular la vista previa.');
      },
      onFinish: () => setProcessing(false),
    });
  };

  const handleApply = () => {
    if (!preview || !destinationId) {
      return;
    }

    setProcessing(true);
    setRequestError(null);

    router.post(cohortAdvanceStore.url(), buildPayload(false), {
      preserveScroll: true,
      onSuccess: (page) => {
        const nextFlash = (page.props as FlashProps).flash;
        const nextResult = nextFlash?.cohortResult ?? null;
        if (!nextResult) {
          setRequestError('No se recibió el resultado del avance.');
          return;
        }

        setResult(nextResult);
        setShowResult(true);
        writeStepToUrl(null);
      },
      onError: () => {
        setRequestError('No se pudo aplicar el avance.');
      },
      onFinish: () => setProcessing(false),
    });
  };

  const handleBoundaryDecisionChange = (
    studentProfileId: number,
    decision: StageBoundaryDecision | null,
  ) => {
    setBoundaryDecisions((previous) => {
      const next = { ...previous };
      if (decision === null) {
        delete next[studentProfileId];
      } else {
        next[studentProfileId] = decision;
      }
      return next;
    });

    if (decision) {
      setRowSelection((previous) => ({
        ...previous,
        [String(studentProfileId)]: true as const,
      }));
    }
  };

  const handleReset = () => {
    setMode('advance');
    setSelectedCareers([]);
    setSelectedEntryGenerations([]);
    discardPreview(false);
    setConfigChangedNotice(false);
    setRequestError(null);
    goToStep(1);
  };

  const applyCount = preview
    ? selectedEligibleCount(preview.rows, rowSelection)
    : 0;
  const excludedCount = preview
    ? preview.rows.filter(
        (row) =>
          isRowSelectable(row) && !rowSelection[String(row.student_profile_id)],
      ).length
    : 0;

  const stepHints: Partial<Record<WizardStep, string>> = {};
  if (destination) {
    stepHints[1] = `${destination.name} · ${
      mode === 'advance' ? 'Subir +1 cuatrimestre' : 'Mismo cuatrimestre'
    }`;
  }
  if (preview) {
    stepHints[2] = `${applyCount} validados · ${excludedCount} omitidos`;
  }

  return (
    <div className="space-y-6" ref={headingRef}>
      {flash?.status && showResult ? (
        <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
          {flash.status}
        </p>
      ) : null}

      {requestError ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
          {requestError}
        </p>
      ) : null}

      {!showResult ? (
        <Stepper currentStep={step} stepHints={stepHints} />
      ) : null}

      {showResult && result ? (
        <ResultSummary result={result} onReset={handleReset} />
      ) : null}

      {!showResult && step === 1 ? (
        <StepConfigure
          careers={careers}
          visibleEntryGenerations={visibleEntryGenerations}
          destination={destination}
          laggingPeriod={laggingPeriod}
          hasAnchoredStudents={scopeMinAnchorSequence !== null}
          mode={mode}
          selectedCareers={selectedCareers}
          selectedEntryGenerations={selectedEntryGenerations}
          processing={processing}
          configChangedNotice={configChangedNotice}
          onModeChange={handleModeChange}
          onCareersChange={handleCareersChange}
          onEntryGenerationsChange={handleEntryGenerationsChange}
          onReview={handleReview}
        />
      ) : null}

      {!showResult && step === 2 && preview ? (
        <StepReview
          preview={preview}
          careers={careers}
          destinationPeriodCode={destination?.name ?? ''}
          rowSelection={rowSelection}
          boundaryDecisions={boundaryDecisions}
          onRowSelectionChange={setRowSelection}
          onBoundaryDecisionChange={handleBoundaryDecisionChange}
          onBack={() => goToStep(1)}
          onContinue={() => goToStep(3)}
        />
      ) : null}

      {!showResult && step === 3 && preview && destination ? (
        <StepConfirm
          destination={destination}
          mode={mode}
          selectedCareers={selectedCareers}
          careers={careers}
          selectedEntryGenerations={selectedEntryGenerations}
          entryGenerations={entryGenerations}
          applyCount={applyCount}
          excludedCount={excludedCount}
          processing={processing}
          onBack={() => goToStep(2)}
          onApply={handleApply}
        />
      ) : null}
    </div>
  );
};
