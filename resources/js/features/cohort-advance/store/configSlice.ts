import type { StateCreator } from 'zustand';
import type {
  CohortAdvanceCareerOption,
  CohortAdvanceEntryGenerationOption,
  CohortAdvanceMode,
} from '../types';
import type { CohortAdvanceStore } from './types';

export type ConfigSlice = {
  mode: CohortAdvanceMode;
  selectedCareers: CohortAdvanceCareerOption[];
  selectedEntryGenerations: CohortAdvanceEntryGenerationOption[];
  setMode: (mode: CohortAdvanceMode) => void;
  setSelectedCareers: (careers: CohortAdvanceCareerOption[]) => void;
  setSelectedEntryGenerations: (
    entries: CohortAdvanceEntryGenerationOption[],
  ) => void;
  hydrateScope: (input: {
    careers: CohortAdvanceCareerOption[];
    entryGenerations: CohortAdvanceEntryGenerationOption[];
    initialCareerIds: number[];
    initialEntryPeriodIds: number[];
  }) => void;
};

export const createConfigSlice: StateCreator<
  CohortAdvanceStore,
  [],
  [],
  ConfigSlice
> = (set, get) => ({
  mode: 'advance',
  selectedCareers: [],
  selectedEntryGenerations: [],

  setMode: (mode) => {
    set({ mode });
    if (get().preview) {
      get().discardPreview(true);
    }
  },

  setSelectedCareers: (careers) => {
    const careerIds = careers.map((career) => career.id);
    set((state) => ({
      selectedCareers: careers,
      selectedEntryGenerations:
        careerIds.length === 0
          ? state.selectedEntryGenerations
          : state.selectedEntryGenerations.filter((entry) =>
              entry.career_ids.some((careerId) =>
                careerIds.includes(careerId),
              ),
            ),
    }));
    if (get().preview) {
      get().discardPreview(true);
    }
  },

  setSelectedEntryGenerations: (entries) => {
    set({ selectedEntryGenerations: entries });
    if (get().preview) {
      get().discardPreview(true);
    }
  },

  hydrateScope: ({
    careers,
    entryGenerations,
    initialCareerIds,
    initialEntryPeriodIds,
  }) =>
    set({
      selectedCareers: careers.filter((career) =>
        initialCareerIds.includes(career.id),
      ),
      selectedEntryGenerations: entryGenerations.filter((entry) =>
        initialEntryPeriodIds.includes(entry.id),
      ),
    }),
});
