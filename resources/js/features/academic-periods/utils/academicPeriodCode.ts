/** Cuatrimestre as a closed month range within a calendar year. */
export type CuatrimestreSlot = 1 | 2 | 3;

export type CuatrimestreBoundary = 'start' | 'end';

export type CuatrimestreDefinition = {
  slot: CuatrimestreSlot;
  /** 0-based month index (Date#getMonth). */
  startMonth: number;
  endMonth: number;
  startMonthLabel: string;
  endMonthLabel: string;
  rangeLabel: string;
};

export const CUATRIMESTRES: readonly CuatrimestreDefinition[] = [
  {
    slot: 1,
    startMonth: 0,
    endMonth: 3,
    startMonthLabel: 'Enero',
    endMonthLabel: 'Abril',
    rangeLabel: 'Enero–Abril',
  },
  {
    slot: 2,
    startMonth: 4,
    endMonth: 7,
    startMonthLabel: 'Mayo',
    endMonthLabel: 'Agosto',
    rangeLabel: 'Mayo–Agosto',
  },
  {
    slot: 3,
    startMonth: 8,
    endMonth: 11,
    startMonthLabel: 'Septiembre',
    endMonthLabel: 'Diciembre',
    rangeLabel: 'Septiembre–Diciembre',
  },
] as const;

const CODE_PATTERN = /^(\d{4})-([1-3])$/;

export const getCuatrimestre = (
  slot: CuatrimestreSlot,
): CuatrimestreDefinition => CUATRIMESTRES[slot - 1];

export const parseAcademicPeriodCode = (
  code: string,
): { year: number; slot: CuatrimestreSlot } | null => {
  const match = CODE_PATTERN.exec(code.trim());
  if (!match) {
    return null;
  }

  return {
    year: Number(match[1]),
    slot: Number(match[2]) as CuatrimestreSlot,
  };
};

export const makeAcademicPeriodCode = (
  year: number,
  slot: CuatrimestreSlot,
): string => `${year}-${slot}`;

export const labelAcademicPeriodCode = (code: string): string | null => {
  const parsed = parseAcademicPeriodCode(code);
  if (!parsed) {
    return null;
  }

  const cuatrimestre = getCuatrimestre(parsed.slot);
  return `${cuatrimestre.rangeLabel} ${parsed.year}`;
};

/** Human label for a boundary pick: "Enero 2026" or "Abril 2027". */
export const labelAcademicPeriodBoundary = (
  code: string,
  boundary: CuatrimestreBoundary,
): string | null => {
  const parsed = parseAcademicPeriodCode(code);
  if (!parsed) {
    return null;
  }

  const cuatrimestre = getCuatrimestre(parsed.slot);
  const monthLabel =
    boundary === 'start'
      ? cuatrimestre.startMonthLabel
      : cuatrimestre.endMonthLabel;

  return `${monthLabel} ${parsed.year}`;
};

export const slotFromBoundaryMonth = (
  monthIndex: number,
  boundary: CuatrimestreBoundary,
): CuatrimestreSlot | null => {
  const match = CUATRIMESTRES.find((item) =>
    boundary === 'start'
      ? item.startMonth === monthIndex
      : item.endMonth === monthIndex,
  );

  return match?.slot ?? null;
};

export const monthFromAcademicPeriodCode = (
  code: string,
  boundary: CuatrimestreBoundary,
): number | null => {
  const parsed = parseAcademicPeriodCode(code);
  if (!parsed) {
    return null;
  }

  const cuatrimestre = getCuatrimestre(parsed.slot);
  return boundary === 'start'
    ? cuatrimestre.startMonth
    : cuatrimestre.endMonth;
};

export const yearFromAcademicPeriodCode = (code: string): number | null =>
  parseAcademicPeriodCode(code)?.year ?? null;

export const isSelectableBoundaryMonth = (
  monthIndex: number,
  boundary: CuatrimestreBoundary,
): boolean => slotFromBoundaryMonth(monthIndex, boundary) !== null;

const sequenceIndex = (year: number, slot: CuatrimestreSlot): number =>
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

/** Inclusive count of cuatrimestres from `from` to `to`, or null if invalid. */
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
