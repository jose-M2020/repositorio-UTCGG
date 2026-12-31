import { useLayoutEffect, useState, type RefObject } from 'react';
import type { StackLayout } from './types';

const MEDIUM: StackLayout = { collapsedCards: 2, peek: 8.75 };
const WIDE: StackLayout = { collapsedCards: 3, peek: 8.75 };

const layoutFor = (widthRem: number): StackLayout | null => {
  if (widthRem >= 68) {
    return WIDE;
  }

  return widthRem >= 56 ? MEDIUM : null;
};

/**
 * Follows the width of the container, not the window, and the text size.
 * Null when a stack does not fit and the cards go in a strip.
 */
export const useStackLayout = (
  ref: RefObject<HTMLElement | null>,
): StackLayout | null => {
  const [layout, setLayout] = useState<StackLayout | null>(WIDE);

  useLayoutEffect(() => {
    const element = ref.current;

    if (!element) {
      return;
    }

    const observer = new ResizeObserver(([entry]) => {
      const rem = parseFloat(
        getComputedStyle(document.documentElement).fontSize,
      );

      setLayout(layoutFor(entry.contentRect.width / rem));
    });

    observer.observe(element);

    return () => observer.disconnect();
  }, [ref]);

  return layout;
};
