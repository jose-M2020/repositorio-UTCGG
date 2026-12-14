import type { ConfigSlice } from './configSlice';
import type { ReviewSlice } from './reviewSlice';
import type { WizardSlice } from './wizardSlice';

export type CohortAdvanceStore = ConfigSlice & WizardSlice & ReviewSlice;
