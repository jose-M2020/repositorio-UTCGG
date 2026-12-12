import type { CohortAdvanceEntryGenerationOption } from '../types';

/**
 * Min anchor sequence for the current configure scope.
 * Derived only from entry generations in scope so an empty list does not
 * invent a destination period.
 */
export const resolveScopeMinAnchorSequence = (
  selectedEntries: CohortAdvanceEntryGenerationOption[],
  visibleEntries: CohortAdvanceEntryGenerationOption[],
): number | null => {
  const source =
    selectedEntries.length > 0
      ? selectedEntries
      : visibleEntries.length > 0
        ? visibleEntries
        : null;

  if (source === null) {
    return null;
  }

  const mins = source
    .map((entry) => entry.min_anchor_sequence)
    .filter((sequence): sequence is number => sequence !== null);

  if (mins.length === 0) {
    return null;
  }

  return Math.min(...mins);
};
