import type { StateCreator } from 'zustand';
import type { WizardStep } from '../types';
import type { CohortApplyResult, CohortPreviewResult } from '../types/api';
import { writeStepToUrl } from '../utils/wizardUrl';
import type { CohortAdvanceStore } from './types';

export type WizardSlice = {
  step: WizardStep;
  showResult: boolean;
  preview: CohortPreviewResult | null;
  result: CohortApplyResult | null;
  processing: boolean;
  configChangedNotice: boolean;
  requestError: string | null;
  goToStep: (step: WizardStep) => void;
  discardPreview: (showNotice?: boolean) => void;
  setPreviewFromResponse: (preview: CohortPreviewResult) => void;
  setApplyResult: (result: CohortApplyResult) => void;
  setProcessing: (processing: boolean) => void;
  setRequestError: (error: string | null) => void;
  resetWizard: () => void;
};

export const createWizardSlice: StateCreator<
  CohortAdvanceStore,
  [],
  [],
  WizardSlice
> = (set, get) => ({
  step: 1,
  showResult: false,
  preview: null,
  result: null,
  processing: false,
  configChangedNotice: false,
  requestError: null,

  goToStep: (step) => {
    set({ showResult: false, step });
    writeStepToUrl(step);
  },

  discardPreview: (showNotice = false) => {
    set({
      preview: null,
      result: null,
      showResult: false,
      configChangedNotice: showNotice,
    });
    get().resetReview();
    if (get().step !== 1) {
      get().goToStep(1);
    }
  },

  setPreviewFromResponse: (preview) => {
    set({
      preview,
      configChangedNotice: false,
      requestError: null,
    });
    get().initReviewFromPreview(preview.rows);
    get().goToStep(2);
  },

  setApplyResult: (result) => {
    set({ result, showResult: true, requestError: null });
    writeStepToUrl(null);
  },

  setProcessing: (processing) => set({ processing }),

  setRequestError: (error) => set({ requestError: error }),

  resetWizard: () => {
    set({
      mode: 'advance',
      selectedCareers: [],
      selectedEntryGenerations: [],
      step: 1,
      showResult: false,
      preview: null,
      result: null,
      processing: false,
      configChangedNotice: false,
      requestError: null,
    });
    get().resetReview();
    writeStepToUrl(1);
  },
});
