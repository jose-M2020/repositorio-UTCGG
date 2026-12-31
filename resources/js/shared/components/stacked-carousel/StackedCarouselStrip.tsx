import { useEffect, useRef, type ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';
import { prefersReducedMotion } from './reduced-motion';
import { getStackTone } from './tones';

type StripCard = {
  key: string | number;
  title: string;
  content: ReactNode;
};

type StackedCarouselStripProps = {
  cards: StripCard[];
  index: number;
  onIndexChange: (index: number) => void;
};

/**
 * Narrow version of the stack: one card and the edge of the next. The browser
 * does the scrolling, so touch, trackpad and focus work as in any page.
 */
export const StackedCarouselStrip = ({
  cards,
  index,
  onIndexChange,
}: StackedCarouselStripProps) => {
  const stripRef = useRef<HTMLDivElement>(null);
  /** Last index the strip scrolled to or reported; null before the first. */
  const shownIndexRef = useRef<number | null>(null);
  /** Card a button is scrolling to; the ones it passes are not reported. */
  const targetRef = useRef<number | null>(null);

  useEffect(() => {
    const strip = stripRef.current;
    const card = strip?.children[index];

    if (!strip || !(card instanceof HTMLElement)) {
      return;
    }

    if (shownIndexRef.current === index) {
      return;
    }

    const isFirst = shownIndexRef.current === null;

    shownIndexRef.current = index;

    if (isFirst && index === 0) {
      return;
    }

    targetRef.current = index;
    strip.scrollTo({
      left: card.offsetLeft,
      behavior: isFirst || prefersReducedMotion() ? 'instant' : 'smooth',
    });
  }, [index]);

  const handleScroll = () => {
    const strip = stripRef.current;

    if (!strip) {
      return;
    }

    const distances = Array.from(strip.children, (card) =>
      Math.abs((card as HTMLElement).offsetLeft - strip.scrollLeft),
    );
    // The last card may not reach the start when the strip is wide.
    const isAtEnd =
      strip.scrollLeft > 0 &&
      strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 1;
    const nearest = isAtEnd
      ? cards.length - 1
      : distances.indexOf(Math.min(...distances));

    if (targetRef.current !== null) {
      if (nearest === targetRef.current) {
        targetRef.current = null;
      }

      return;
    }

    if (nearest !== shownIndexRef.current) {
      shownIndexRef.current = nearest;
      onIndexChange(nearest);
    }
  };

  const releaseTarget = () => {
    targetRef.current = null;
  };

  return (
    <div
      ref={stripRef}
      onScroll={handleScroll}
      onPointerDown={releaseTarget}
      onWheel={releaseTarget}
      className="relative flex snap-x snap-mandatory [scrollbar-width:none] gap-3 overflow-x-auto overscroll-x-contain"
    >
      {cards.map((card, cardIndex) => (
        <div
          key={card.key}
          role="group"
          aria-roledescription="tarjeta"
          aria-label={`${cardIndex + 1} de ${cards.length}: ${card.title}`}
          data-active={cardIndex === index || undefined}
          tabIndex={-1}
          className={cn(
            '@container shrink-0 snap-start overflow-hidden rounded-3xl outline-none focus-visible:outline-2 focus-visible:-outline-offset-6 focus-visible:outline-current',
            cards.length > 1 ? 'w-[88%] max-w-md' : 'w-full',
            getStackTone(cardIndex).surface,
          )}
        >
          {card.content}
        </div>
      ))}
    </div>
  );
};
