import { describe, expect, it } from 'vitest';
import { getCardBox, getContentOpacity, getMountedRange } from './geometry';
import type { StackLayout } from './types';

const LAYOUT: StackLayout = {
  collapsedCards: 3,
  peek: 8,
};

const visibleCards = (position: number, total: number) =>
  Array.from({ length: total }, (_, index) => index).filter(
    (index) => getCardBox(index, position, total, LAYOUT).visible,
  );

describe('stacked carousel geometry', () => {
  it('should keep the open card and three collapsed ones in view along the whole list', () => {
    expect(visibleCards(0, 20)).toEqual([0, 1, 2, 3]);
    expect(visibleCards(10, 20)).toEqual([9, 10, 11, 12]);
    expect(visibleCards(19, 20)).toEqual([16, 17, 18, 19]);
  });

  it('should show every card when there are fewer than fit', () => {
    expect(visibleCards(0, 1)).toEqual([0]);
    expect(visibleCards(1, 3)).toEqual([0, 1, 2]);
  });

  it('should give a single card the full width', () => {
    expect(getCardBox(0, 0, 1, LAYOUT).width).toMatchObject({ percent: 100 });
  });

  it('should place a card halfway between two positions while dragging', () => {
    const from = getCardBox(1, 0, 20, LAYOUT);
    const to = getCardBox(1, 1, 20, LAYOUT);
    const middle = getCardBox(1, 0.5, 20, LAYOUT);

    expect(middle.left.rem).toBe((from.left.rem + to.left.rem) / 2);
    expect(middle.width.percent).toBe(50);
  });

  it('should trade layers only when the two cards sit side by side', () => {
    const [left, right] = [4, 5].map((index) =>
      getCardBox(index, 4.5, 20, LAYOUT),
    );

    expect(left.left.rem + left.width.rem).toBeCloseTo(right.left.rem);
    expect(left.left.percent + left.width.percent).toBeCloseTo(
      right.left.percent,
    );
    expect(getCardBox(4, 4, 20, LAYOUT).layer).toBeGreaterThan(
      getCardBox(5, 4, 20, LAYOUT).layer,
    );
    expect(getCardBox(5, 5, 20, LAYOUT).layer).toBeGreaterThan(
      getCardBox(4, 5, 20, LAYOUT).layer,
    );
  });

  it('should never show the panel and the collapsed title together', () => {
    for (const isOpening of [true, false]) {
      for (let position = 0; position <= 2; position += 0.05) {
        const { panel, title } = getContentOpacity(1, position, isOpening);

        expect(Math.min(panel, title)).toBe(0);
      }
    }
  });

  it('should keep the panel of both cards while they are wide', () => {
    expect(getContentOpacity(0, 0.5, false).panel).toBe(1);
    expect(getContentOpacity(1, 0.25, true).panel).toBe(1);
  });

  it('should mount a bounded range that always includes the visible cards', () => {
    const { start, end } = getMountedRange(50, 100, LAYOUT);

    expect(end - start).toBeLessThan(20);
    expect(visibleCards(50, 100).every((i) => i >= start && i < end)).toBe(
      true,
    );
  });
});
