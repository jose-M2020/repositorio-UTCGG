import type { OnChangeFn, RowSelectionState } from '@tanstack/react-table';
import type { StateCreator } from 'zustand';
import type { StageBoundaryDecision } from '../types';
import type { CohortPreviewRow } from '../types/api';
import { buildDefaultRowSelection } from '../utils/reviewStats';
import type { CohortAdvanceStore } from './types';

export type ReviewSlice = {
  rowSelection: RowSelectionState;
  boundaryDecisions: Record<number, StageBoundaryDecision>;
  setRowSelection: OnChangeFn<RowSelectionState>;
  setBoundaryDecision: (
    studentProfileId: number,
    decision: StageBoundaryDecision | null,
  ) => void;
  initReviewFromPreview: (rows: CohortPreviewRow[]) => void;
  resetReview: () => void;
};

export const createReviewSlice: StateCreator<
  CohortAdvanceStore,
  [],
  [],
  ReviewSlice
> = (set) => ({
  rowSelection: {},
  boundaryDecisions: {},

  setRowSelection: (updater) =>
    set((state) => ({
      rowSelection:
        typeof updater === 'function' ? updater(state.rowSelection) : updater,
    })),

  setBoundaryDecision: (studentProfileId, decision) =>
    set((state) => {
      const boundaryDecisions = { ...state.boundaryDecisions };
      if (decision === null) {
        delete boundaryDecisions[studentProfileId];
      } else {
        boundaryDecisions[studentProfileId] = decision;
      }

      const rowSelection = decision
        ? {
            ...state.rowSelection,
            [String(studentProfileId)]: true as const,
          }
        : state.rowSelection;

      return { boundaryDecisions, rowSelection };
    }),

  initReviewFromPreview: (rows) =>
    set({
      rowSelection: buildDefaultRowSelection(rows),
      boundaryDecisions: {},
    }),

  resetReview: () =>
    set({
      rowSelection: {},
      boundaryDecisions: {},
    }),
});
