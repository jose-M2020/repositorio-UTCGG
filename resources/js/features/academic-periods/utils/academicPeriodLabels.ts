import { getTermSlot, type TermBoundary, type TermSlot } from '../constants/termSlots';
import { parseAcademicPeriodCode } from './academicPeriodCode';

export const labelTermOrdinal = (slot: TermSlot): string => getTermSlot(slot).ordinalLabel;

export const labelAcademicPeriodCode = (code: string): string | null => {
  const parsed = parseAcademicPeriodCode(code);
  if (!parsed) {
    return null;
  }

  const term = getTermSlot(parsed.slot);
  return `${term.rangeLabel} ${parsed.year}`;
};

/** Human label for a boundary pick: "Enero 2026" or "Abril 2027". */
export const labelAcademicPeriodBoundary = (
  code: string,
  boundary: TermBoundary,
): string | null => {
  const parsed = parseAcademicPeriodCode(code);
  if (!parsed) {
    return null;
  }

  const term = getTermSlot(parsed.slot);
  const monthLabel =
    boundary === 'start' ? term.startMonthLabel : term.endMonthLabel;

  return `${monthLabel} ${parsed.year}`;
};

export const defaultNameForCode = (code: string): string | null => {
  const parsed = parseAcademicPeriodCode(code);
  if (!parsed) {
    return null;
  }

  return `${getTermSlot(parsed.slot).rangeLabel} ${parsed.year}`;
};
