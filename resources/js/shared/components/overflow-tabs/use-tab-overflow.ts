import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

/** Sub-pixel tolerance: widths come from getBoundingClientRect (fractional). */
const TOLERANCE = 0.5;

/**
 * How many tabs fit before the rest must go into "More".
 * Layout is [tab][gap][tab]...[gap][More]; "More" is only reserved when needed.
 */
export const computeVisibleCount = (
  tabWidths: number[],
  moreWidth: number,
  gap: number,
  available: number,
): number => {
  const n = tabWidths.length;
  if (n === 0) {
    return 0;
  }

  const total = tabWidths.reduce((sum, width) => sum + width, 0) + gap * (n - 1);
  if (total <= available + TOLERANCE) {
    return n;
  }

  let used = moreWidth;
  let count = 0;
  for (const width of tabWidths) {
    const next = used + gap + width;
    if (next > available + TOLERANCE) {
      break;
    }
    used = next;
    count += 1;
  }
  return count;
};

/**
 * Measures a hidden copy of all tabs (+ "More") against the container width
 * so the result never depends on what is currently visible (avoids flicker).
 */
export const useTabOverflow = (itemCount: number) => {
  const rowRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const [visibleCount, setVisibleCount] = useState(itemCount);
  const countRef = useRef(itemCount);

  const measure = useCallback((sync: boolean) => {
    const row = rowRef.current;
    const measurer = measureRef.current;
    if (!row || !measurer) {
      return;
    }

    const available = row.getBoundingClientRect().width;
    if (available <= 0) {
      return;
    }

    const tabs = measurer.querySelectorAll<HTMLElement>('[data-measure="tab"]');
    const more = measurer.querySelector<HTMLElement>('[data-measure="more"]');
    const gap = Number.parseFloat(getComputedStyle(measurer).columnGap) || 0;

    const next = computeVisibleCount(
      Array.from(tabs, (element) => element.getBoundingClientRect().width),
      more ? more.getBoundingClientRect().width : 0,
      gap,
      available,
    );

    if (next === countRef.current) {
      return;
    }
    countRef.current = next;

    if (sync) {
      flushSync(() => setVisibleCount(next));
      return;
    }
    setVisibleCount(next);
  }, []);

  useLayoutEffect(() => {
    measure(false);
  });

  useEffect(() => {
    const row = rowRef.current;
    const measurer = measureRef.current;
    if (!row || !measurer || typeof ResizeObserver === 'undefined') {
      return;
    }

    const observer = new ResizeObserver(() => measure(true));
    observer.observe(row);
    observer.observe(measurer);

    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) {
        measure(true);
      }
    });

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [measure]);

  return {
    rowRef,
    measureRef,
    visibleCount: Math.min(visibleCount, itemCount),
  };
};
