import {
  TERM_SLOTS,
  getTermSlot,
  type TermBoundary,
  type TermSlot,
} from '../constants/termSlots';
import { parseAcademicPeriodCode } from './academicPeriodCode';

export const slotFromBoundaryMonth = (
  monthIndex: number,
  boundary: TermBoundary,
): TermSlot | null => {
  const match = TERM_SLOTS.find((item) =>
    boundary === 'start'
      ? item.startMonth === monthIndex
      : item.endMonth === monthIndex,
  );

  return match?.slot ?? null;
};

export const monthFromAcademicPeriodCode = (
  code: string,
  boundary: TermBoundary,
): number | null => {
  const parsed = parseAcademicPeriodCode(code);
  if (!parsed) {
    return null;
  }

  const term = getTermSlot(parsed.slot);
  return boundary === 'start' ? term.startMonth : term.endMonth;
};

export const yearFromAcademicPeriodCode = (code: string): number | null =>
  parseAcademicPeriodCode(code)?.year ?? null;

export const isSelectableBoundaryMonth = (
  monthIndex: number,
  boundary: TermBoundary,
): boolean => slotFromBoundaryMonth(monthIndex, boundary) !== null;

/** Map any calendar month (0–11) to its term slot. */
export const slotFromCalendarMonth = (
  monthIndex: number,
): TermSlot | null => {
  const match = TERM_SLOTS.find(
    (item) => monthIndex >= item.startMonth && monthIndex <= item.endMonth,
  );

  return match?.slot ?? null;
};

export type SlotDateBounds = {
  /** Inclusive first day of the slot (local Date at midnight). */
  start: Date;
  /** Inclusive last day of the slot (local Date at midnight). */
  end: Date;
};

/** Inclusive month window for a code, or null if the code is invalid. */
export const slotDateBoundsFromCode = (code: string): SlotDateBounds | null => {
  const parsed = parseAcademicPeriodCode(code);
  if (!parsed) {
    return null;
  }

  const term = getTermSlot(parsed.slot);
  const lastDay = new Date(parsed.year, term.endMonth + 1, 0).getDate();

  return {
    start: new Date(parsed.year, term.startMonth, 1),
    end: new Date(parsed.year, term.endMonth, lastDay),
  };
};
