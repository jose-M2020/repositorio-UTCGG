import type { RowSelectionState } from '@tanstack/react-table';
import type { CohortPreviewResult, CohortPreviewRow } from '../types/api';
import { getRowStatus, isRowSelectable } from './actionLabels';

export type ReviewStatusFilter =
  | 'all'
  | 'will_update'
  | 'needs_decision'
  | 'skipped'
  | 'without_anchor';

export type ReviewStats = {
  willUpdate: number;
  needsDecision: number;
  skipped: number;
  withoutAnchor: number;
};

export const computeReviewStats = (
  preview: CohortPreviewResult,
): ReviewStats => {
  let willUpdate = 0;
  let needsDecision = 0;
  let skipped = 0;

  for (const row of preview.rows) {
    const status = getRowStatus(row);
    if (status === 'will_update') {
      willUpdate += 1;
    } else if (status === 'needs_decision') {
      needsDecision += 1;
    } else {
      skipped += 1;
    }
  }

  return {
    willUpdate,
    needsDecision,
    skipped,
    withoutAnchor: preview.without_anchor,
  };
};

export const filterRowsByStatus = (
  rows: CohortPreviewRow[],
  filter: ReviewStatusFilter,
): CohortPreviewRow[] => {
  if (filter === 'all' || filter === 'without_anchor') {
    return rows;
  }

  return rows.filter((row) => getRowStatus(row) === filter);
};

export const buildDefaultRowSelection = (
  rows: CohortPreviewRow[],
): RowSelectionState => {
  const selection: RowSelectionState = {};

  for (const row of rows) {
    if (!isRowSelectable(row)) {
      continue;
    }

    if (getRowStatus(row) === 'needs_decision') {
      continue;
    }

    selection[String(row.student_profile_id)] = true;
  }

  return selection;
};

export const selectedEligibleCount = (
  rows: CohortPreviewRow[],
  rowSelection: RowSelectionState,
): number =>
  rows.filter(
    (row) =>
      isRowSelectable(row) && rowSelection[String(row.student_profile_id)],
  ).length;

export const eligibleCount = (rows: CohortPreviewRow[]): number =>
  rows.filter((row) => isRowSelectable(row)).length;
