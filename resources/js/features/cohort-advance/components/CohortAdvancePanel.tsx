import { router, usePage } from '@inertiajs/react';
import { useEffect, useRef } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { store as cohortAdvanceStore } from '@/routes/academic/cohort-advance';
import { useCohortAdvanceStore } from '../store';
import type { CohortApplyResult, CohortPreviewResult } from '../types/api';
import type {
  CohortAdvanceCareerOption,
  CohortAdvanceEntryGenerationOption,
  CohortAdvancePeriodOption,
  WizardStep,
} from '../types';
import { buildCohortAdvancePayload } from '../utils/buildPayload';
import { resolveScopeMinAnchorSequence } from '../utils/destinationHints';
import { selectedEligibleCount } from '../utils/reviewStats';
import { isRowSelectable } from '../utils/actionLabels';
import { readStepFromUrl, writeStepToUrl } from '../utils/wizardUrl';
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

export const CohortAdvancePanel = ({
  academicPeriods,
  careers,
  entryGenerations,
  initialCareerIds = [],
  initialEntryPeriodIds = [],
}: CohortAdvancePanelProps) => {
  const { flash } = usePage().props as FlashProps;
  const headingRef = useRef<HTMLDivElement>(null);

  const {
    step,
    showResult,
    mode,
    selectedCareers,
    selectedEntryGenerations,
    preview,
    result,
    requestError,
    rowSelection,
    hydrateScope,
    goToStep,
    setPreviewFromResponse,
    setApplyResult,
    setProcessing,
    setRequestError,
    resetWizard,
  } = useCohortAdvanceStore(
    useShallow((state) => ({
      step: state.step,
      showResult: state.showResult,
      mode: state.mode,
      selectedCareers: state.selectedCareers,
      selectedEntryGenerations: state.selectedEntryGenerations,
      preview: state.preview,
      result: state.result,
      requestError: state.requestError,
      rowSelection: state.rowSelection,
      hydrateScope: state.hydrateScope,
      goToStep: state.goToStep,
      setPreviewFromResponse: state.setPreviewFromResponse,
      setApplyResult: state.setApplyResult,
      setProcessing: state.setProcessing,
      setRequestError: state.setRequestError,
      resetWizard: state.resetWizard,
    })),
  );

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
  const destinationId = destination?.id;

  useEffect(() => {
    hydrateScope({
      careers,
      entryGenerations,
      initialCareerIds,
      initialEntryPeriodIds,
    });

    const initial = readStepFromUrl();
    if (initial !== 1) {
      writeStepToUrl(1);
    }

    return () => {
      useCohortAdvanceStore.getState().resetWizard();
    };
    // Hydrate once from page props on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional mount-only seed
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      const nextStep = readStepFromUrl();
      const currentPreview = useCohortAdvanceStore.getState().preview;
      if ((nextStep === 2 || nextStep === 3) && !currentPreview) {
        writeStepToUrl(1);
        goToStep(1);
        return;
      }
      useCohortAdvanceStore.setState({ showResult: false, step: nextStep });
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [goToStep]);

  useEffect(() => {
    headingRef.current
      ?.querySelector<HTMLElement>('h2')
      ?.focus({ preventScroll: true });
  }, [step, showResult]);

  const handleReview = () => {
    if (!destinationId) {
      return;
    }

    setProcessing(true);
    setRequestError(null);

    router.post(
      cohortAdvanceStore.url(),
      buildCohortAdvancePayload(destinationId, true),
      {
        preserveScroll: true,
        onSuccess: (page) => {
          const nextFlash = (page.props as FlashProps).flash;
          const nextPreview = nextFlash?.cohortPreview ?? null;
          if (!nextPreview) {
            setRequestError(
              'No se recibió la vista previa. Inténtalo de nuevo.',
            );
            return;
          }

          setPreviewFromResponse(nextPreview);
        },
        onError: () => {
          setRequestError('No se pudo calcular la vista previa.');
        },
        onFinish: () => setProcessing(false),
      },
    );
  };

  const handleApply = () => {
    if (!preview || !destinationId) {
      return;
    }

    setProcessing(true);
    setRequestError(null);

    router.post(
      cohortAdvanceStore.url(),
      buildCohortAdvancePayload(destinationId, false),
      {
        preserveScroll: true,
        onSuccess: (page) => {
          const nextFlash = (page.props as FlashProps).flash;
          const nextResult = nextFlash?.cohortResult ?? null;
          if (!nextResult) {
            setRequestError('No se recibió el resultado del avance.');
            return;
          }

          setApplyResult(nextResult);
        },
        onError: () => {
          setRequestError('No se pudo aplicar el avance.');
        },
        onFinish: () => setProcessing(false),
      },
    );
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
        <ResultSummary result={result} onReset={resetWizard} />
      ) : null}

      {!showResult && step === 1 ? (
        <StepConfigure
          careers={careers}
          visibleEntryGenerations={visibleEntryGenerations}
          destination={destination}
          laggingPeriod={laggingPeriod}
          hasAnchoredStudents={scopeMinAnchorSequence !== null}
          onReview={handleReview}
        />
      ) : null}

      {!showResult && step === 2 && preview ? (
        <StepReview
          careers={careers}
          destinationPeriodCode={destination?.name ?? ''}
        />
      ) : null}

      {!showResult && step === 3 && preview && destination ? (
        <StepConfirm
          destination={destination}
          careers={careers}
          entryGenerations={entryGenerations}
          onApply={handleApply}
        />
      ) : null}
    </div>
  );
};
