import type { CohortAdvanceEntryGenerationOption } from '../types';

export const resolveScopeMinAnchorSequence = (
  selectedEntries: CohortAdvanceEntryGenerationOption[],
  visibleEntries: CohortAdvanceEntryGenerationOption[],
  fallbackMinAnchorSequence: number | null,
): number | null => {
  const source =
    selectedEntries.length > 0
      ? selectedEntries
      : visibleEntries.length > 0
        ? visibleEntries
        : null;

  if (source === null) {
    return fallbackMinAnchorSequence;
  }

  const mins = source
    .map((entry) => entry.min_anchor_sequence)
    .filter((sequence): sequence is number => sequence !== null);

  if (mins.length === 0) {
    return fallbackMinAnchorSequence;
  }

  return Math.min(...mins);
};
