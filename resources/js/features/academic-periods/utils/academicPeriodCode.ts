import type { TermSlot } from '../constants/termSlots';

const CODE_PATTERN = /^(\d{4})-([1-3])$/;

export const parseAcademicPeriodCode = (
  code: string,
): { year: number; slot: TermSlot } | null => {
  const match = CODE_PATTERN.exec(code.trim());
  if (!match) {
    return null;
  }

  return {
    year: Number(match[1]),
    slot: Number(match[2]) as TermSlot,
  };
};

export const makeAcademicPeriodCode = (
  year: number,
  slot: TermSlot,
): string => `${year}-${slot}`;

export const nextTermSlot = (
  year: number,
  slot: TermSlot,
): { year: number; slot: TermSlot } => {
  if (slot >= 3) {
    return { year: year + 1, slot: 1 };
  }

  return { year, slot: (slot + 1) as TermSlot };
};

export const previousTermSlot = (
  year: number,
  slot: TermSlot,
): { year: number; slot: TermSlot } => {
  if (slot <= 1) {
    return { year: year - 1, slot: 3 };
  }

  return { year, slot: (slot - 1) as TermSlot };
};

type TermPointer = {
  year: number;
  slot: TermSlot;
};

const isWithinYearBounds = (
  pointer: TermPointer,
  fromYear: number,
  toYear: number,
): boolean => pointer.year >= fromYear && pointer.year <= toYear;

/** Walk forward/backward until an unused code is found, or null if none. */
export const findAvailableTermSlot = (
  start: TermPointer,
  direction: 'next' | 'previous',
  takenCodes: ReadonlySet<string>,
  fromYear: number,
  toYear: number,
  options?: { includeStart?: boolean },
): TermPointer | null => {
  const includeStart = options?.includeStart ?? false;
  let current = start;

  if (
    includeStart &&
    isWithinYearBounds(current, fromYear, toYear) &&
    !takenCodes.has(makeAcademicPeriodCode(current.year, current.slot))
  ) {
    return current;
  }

  const maxSteps = (toYear - fromYear + 1) * 3;
  for (let step = 0; step < maxSteps; step += 1) {
    current =
      direction === 'next'
        ? nextTermSlot(current.year, current.slot)
        : previousTermSlot(current.year, current.slot);

    if (!isWithinYearBounds(current, fromYear, toYear)) {
      return null;
    }

    if (!takenCodes.has(makeAcademicPeriodCode(current.year, current.slot))) {
      return current;
    }
  }

  return null;
};

const sequenceIndex = (year: number, slot: TermSlot): number =>
  year * 3 + slot;

/** Chronological order: negative if a < b. */
export const compareAcademicPeriodCodes = (a: string, b: string): number => {
  const parsedA = parseAcademicPeriodCode(a);
  const parsedB = parseAcademicPeriodCode(b);
  if (!parsedA || !parsedB) {
    return a.localeCompare(b);
  }

  return (
    sequenceIndex(parsedA.year, parsedA.slot) -
    sequenceIndex(parsedB.year, parsedB.slot)
  );
};

/** Inclusive count of terms from `from` to `to`, or null if invalid. */
export const countAcademicPeriodsInRange = (
  from: string,
  to: string,
): number | null => {
  const parsedFrom = parseAcademicPeriodCode(from);
  const parsedTo = parseAcademicPeriodCode(to);
  if (!parsedFrom || !parsedTo) {
    return null;
  }

  const diff =
    sequenceIndex(parsedTo.year, parsedTo.slot) -
    sequenceIndex(parsedFrom.year, parsedFrom.slot);

  if (diff < 0) {
    return null;
  }

  return diff + 1;
};
