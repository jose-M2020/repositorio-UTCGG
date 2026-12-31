import type { CardBox, StackLayout, StackLength } from './types';

/** Part of a card tucked under its neighbor, seen past its round corner. */
const OVERLAP_REM = 2;
const DROP_STEP_REM = 1.25;
const MAX_DROP_STEPS = 4;
const TOP_LAYER = 1000;

const lerp = (from: number, to: number, progress: number) =>
  from + (to - from) * progress;

const lerpLength = (
  from: StackLength,
  to: StackLength,
  progress: number,
): StackLength => ({
  percent: lerp(from.percent, to.percent, progress),
  rem: lerp(from.rem, to.rem, progress),
});

const clamp01 = (value: number) => Math.max(0, Math.min(value, 1));

export const clampIndex = (index: number, total: number) =>
  Math.max(0, Math.min(index, total - 1));

export const countCollapsed = (total: number, layout: StackLayout) =>
  Math.min(layout.collapsedCards, total - 1);

export const getPanelWidth = (
  total: number,
  layout: StackLayout,
): StackLength => ({
  percent: 100,
  rem: -countCollapsed(total, layout) * layout.peek,
});

/**
 * Collapsed cards in view before the open one: the previous one when there is
 * room, and more near the end, so the stack always fills the same width.
 */
const countBefore = (active: number, total: number, layout: StackLayout) => {
  const collapsed = countCollapsed(total, layout);
  const remaining = total - 1 - active;
  const previous = collapsed > 1 ? Math.min(active, 1) : 0;

  return Math.max(previous, collapsed - remaining);
};

type Strip = {
  start: StackLength;
  end: StackLength;
  visible: boolean;
};

/**
 * Part of the stack that belongs to a card, without what it tucks under its
 * neighbors. Strips never overlap; the ones out of view have no width.
 */
const getStrip = (
  index: number,
  active: number,
  total: number,
  layout: StackLayout,
): Strip => {
  const { peek } = layout;
  const before = countBefore(active, total, layout);
  const after = countCollapsed(total, layout) - before;
  const distance = Math.abs(index - active);
  const fromLeft = (cards: number) => ({
    percent: 0,
    rem: Math.max(cards, 0) * peek,
  });
  const fromRight = (cards: number) => ({
    percent: 100,
    rem: -Math.max(cards, 0) * peek,
  });

  if (index < active) {
    return {
      start: fromLeft(before - distance),
      end: fromLeft(before - distance + 1),
      visible: distance <= before,
    };
  }

  if (index === active) {
    return { start: fromLeft(before), end: fromRight(after), visible: true };
  }

  return {
    start: fromRight(after - distance + 1),
    end: fromRight(after - distance),
    visible: distance <= after,
  };
};

const getDrop = (index: number, active: number) =>
  Math.min(Math.abs(index - active), MAX_DROP_STEPS) * DROP_STEP_REM;

/**
 * Box of a card at any position, including between two cards.
 *
 * The open card lies over both sides, so two neighbors trade layers when the
 * stack moves from one to the other. Their overlap closes until they sit side
 * by side, they trade, and it opens the other way: the change is never seen.
 */
export const getCardBox = (
  index: number,
  position: number,
  total: number,
  layout: StackLayout,
): CardBox => {
  const active = Math.floor(position);
  const next = Math.min(active + 1, total - 1);
  const progress = position - active;
  const from = getStrip(index, active, total, layout);
  const to = getStrip(index, next, total, layout);
  const start = lerpLength(from.start, to.start, progress);
  const end = lerpLength(from.end, to.end, progress);
  const offset = index - position;
  const tuckedLeft = clamp01(2 * offset - 1) * OVERLAP_REM;
  const tuckedRight = clamp01(-2 * offset - 1) * OVERLAP_REM;

  return {
    left: { percent: start.percent, rem: start.rem - tuckedLeft },
    width: {
      percent: end.percent - start.percent,
      rem: end.rem - start.rem + tuckedLeft + tuckedRight,
    },
    drop: lerp(getDrop(index, active), getDrop(index, next), progress),
    layer: Math.round(TOP_LAYER - Math.abs(offset) * 10),
    visible: from.visible || (progress > 0 && to.visible),
  };
};

/** 0 at `from`, 1 at `to`, in either direction. */
const ramp = (value: number, from: number, to: number) =>
  clamp01((value - from) / (to - from));

/**
 * The panel and the collapsed title share the space of the card, so one is
 * gone before the other appears. The change happens while the card is narrow:
 * a wide card without its panel looks empty. So an opening card shows it from
 * the start, and a closing one keeps it, cut by its neighbor, until it is small.
 */
export const getContentOpacity = (
  index: number,
  position: number,
  isOpening: boolean,
) => {
  const collapsed = clamp01(Math.abs(index - position));

  if (isOpening) {
    return {
      panel: ramp(collapsed, 0.92, 0.78),
      title: ramp(collapsed, 0.92, 1),
    };
  }

  return {
    panel: ramp(collapsed, 0.72, 0.6),
    title: ramp(collapsed, 0.72, 0.84),
  };
};

/**
 * Cards to keep mounted. It reaches past the ones in view so that opening the
 * farthest visible card finds its next neighbors ready to slide in.
 */
export const getMountedRange = (
  position: number,
  total: number,
  layout: StackLayout,
) => {
  const reach = countCollapsed(total, layout) * 2 + 1;
  const center = Math.round(position);

  return {
    start: Math.max(0, center - reach),
    end: Math.min(total, center + reach + 1),
  };
};

/** `unit` is what the percent refers to: the parent (%) or the stack (cqw). */
export const toCssLength = (
  { percent, rem }: StackLength,
  unit: '%' | 'cqw' = '%',
) => `calc(${percent}${unit} + ${rem}rem)`;
