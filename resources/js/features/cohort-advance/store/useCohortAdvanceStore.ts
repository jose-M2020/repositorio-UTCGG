import { create } from 'zustand';
import { createConfigSlice } from './configSlice';
import { createReviewSlice } from './reviewSlice';
import type { CohortAdvanceStore } from './types';
import { createWizardSlice } from './wizardSlice';

export const useCohortAdvanceStore = create<CohortAdvanceStore>()((...a) => ({
  ...createConfigSlice(...a),
  ...createWizardSlice(...a),
  ...createReviewSlice(...a),
}));
