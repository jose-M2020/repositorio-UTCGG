import type { RowSelectionState } from '@tanstack/react-table';
import type { CohortPreviewRow } from '../types/api';
import { getRowStatus, isRowSelectable } from './actionLabels';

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
