/** Academic term as a closed month range within a calendar year. */
export type TermSlot = 1 | 2 | 3;

export type TermBoundary = 'start' | 'end';

export type TermSlotDefinition = {
  slot: TermSlot;
  /** 0-based month index (Date#getMonth). */
  startMonth: number;
  endMonth: number;
  startMonthLabel: string;
  endMonthLabel: string;
  /** Display: "1.º cuatrimestre". */
  ordinalLabel: string;
  /** Display: "Enero–Abril" (derived from month labels). */
  rangeLabel: string;
};

const TERM_SLOT_DEFS = [
  {
    slot: 1 as const,
    startMonth: 0,
    endMonth: 3,
    startMonthLabel: 'Enero',
    endMonthLabel: 'Abril',
    ordinalLabel: '1.º cuatrimestre',
  },
  {
    slot: 2 as const,
    startMonth: 4,
    endMonth: 7,
    startMonthLabel: 'Mayo',
    endMonthLabel: 'Agosto',
    ordinalLabel: '2.º cuatrimestre',
  },
  {
    slot: 3 as const,
    startMonth: 8,
    endMonth: 11,
    startMonthLabel: 'Septiembre',
    endMonthLabel: 'Diciembre',
    ordinalLabel: '3.º cuatrimestre',
  },
] as const;

export const TERM_SLOTS: readonly TermSlotDefinition[] = TERM_SLOT_DEFS.map(
  (item) => ({
    ...item,
    rangeLabel: `${item.startMonthLabel}–${item.endMonthLabel}`,
  }),
);

export const getTermSlot = (slot: TermSlot): TermSlotDefinition =>
  TERM_SLOTS[slot - 1];
