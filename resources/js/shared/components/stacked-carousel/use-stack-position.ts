import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from './reduced-motion';

const DURATION_MS = 480;
/** Longer trips (Home, End) skip ahead and only show the last cards. */
const MAX_ANIMATED_CARDS = 4;

const easeOut = (progress: number) => 1 - (1 - progress) ** 3;

/**
 * Open card, with decimals while it moves. Clicks and drags share it, so the
 * cards go through the same shapes either way and can change course midway.
 */
export const useStackPosition = () => {
  const [position, setPosition] = useState(0);
  const positionRef = useRef(0);
  const frameRef = useRef(0);

  useEffect(() => () => cancelAnimationFrame(frameRef.current), []);

  const jumpTo = (next: number) => {
    cancelAnimationFrame(frameRef.current);
    positionRef.current = next;
    setPosition(next);
  };

  const animateTo = (target: number) => {
    if (prefersReducedMotion()) {
      jumpTo(target);
      return;
    }

    cancelAnimationFrame(frameRef.current);

    const distance = Math.max(
      -MAX_ANIMATED_CARDS,
      Math.min(target - positionRef.current, MAX_ANIMATED_CARDS),
    );
    const startedAt = performance.now();

    const step = (now: number) => {
      const progress = Math.max(
        0,
        Math.min((now - startedAt) / DURATION_MS, 1),
      );
      const next =
        progress === 1 ? target : target - distance * (1 - easeOut(progress));

      positionRef.current = next;
      setPosition(next);

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(step);
      }
    };

    frameRef.current = requestAnimationFrame(step);
  };

  return { position, jumpTo, animateTo };
};
