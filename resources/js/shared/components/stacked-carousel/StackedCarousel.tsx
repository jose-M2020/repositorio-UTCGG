import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { cn } from '@/shared/lib/cn';
import { clampIndex, getMountedRange } from './geometry';
import { StackedCarouselCard } from './StackedCarouselCard';
import { StackedCarouselControls } from './StackedCarouselControls';
import { StackedCarouselStrip } from './StackedCarouselStrip';
import { getStackTone } from './tones';
import type { StackLayout, StackedCarouselProps } from './types';
import { useStackDrag } from './use-stack-drag';
import { useStackLayout } from './use-stack-layout';
import { useStackPosition } from './use-stack-position';

/**
 * Stack of overlapping cards with one open and the rest collapsed beside it,
 * for any number of items. Moves with its buttons, by opening a collapsed
 * card, by dragging or swiping, and with the arrow, Home and End keys.
 */
export const StackedCarousel = <Item,>({
  items,
  label,
  getKey,
  getTitle,
  renderPanel,
}: StackedCarouselProps<Item>) => {
  const total = items.length;
  const stackRef = useRef<HTMLDivElement>(null);
  const shouldFocusCardRef = useRef(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  /** Card the current or last move started from. */
  const [originIndex, setOriginIndex] = useState(0);
  const [announcement, setAnnouncement] = useState('');
  const layout = useStackLayout(stackRef);
  const stack = useStackPosition();
  // The list can shrink while the page is open.
  const activeIndex = clampIndex(selectedIndex, total);
  const position = clampIndex(stack.position, total);

  const announce = (index: number) =>
    setAnnouncement(`${index + 1} de ${total}: ${getTitle(items[index])}`);

  const goTo = (index: number) => {
    const next = clampIndex(index, total);

    if (next === activeIndex) {
      return;
    }

    const focusIsInCards = Boolean(
      stackRef.current?.contains(document.activeElement),
    );

    // The focused control goes away with its card, so the open card takes the
    // focus, which also announces it. Otherwise the live region does.
    shouldFocusCardRef.current = focusIsInCards;

    if (focusIsInCards) {
      setAnnouncement('');
    } else {
      announce(next);
    }

    setOriginIndex(activeIndex);
    setSelectedIndex(next);

    if (layout) {
      stack.animateTo(next);
    } else {
      stack.jumpTo(next);
    }
  };

  /** The strip is already there: the user swiped it. */
  const handleStripChange = (index: number) => {
    setOriginIndex(index);
    setSelectedIndex(index);
    stack.jumpTo(index);
    announce(index);
  };

  const { isDragging, handlers } = useStackDrag({
    activeIndex,
    position,
    total,
    onDragStart: () => setOriginIndex(activeIndex),
    onDrag: stack.jumpTo,
    onRelease: (index) => {
      if (clampIndex(index, total) === activeIndex) {
        stack.animateTo(activeIndex);
      } else {
        goTo(index);
      }
    },
  });

  // On every render, because a far card only comes into view near the end of
  // the animation, and a card out of view cannot take the focus.
  useEffect(() => {
    if (!shouldFocusCardRef.current) {
      return;
    }

    const card = stackRef.current?.querySelector<HTMLElement>('[data-active]');

    card?.focus({ preventScroll: true });
    shouldFocusCardRef.current = document.activeElement !== card;
  });

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    // Alt+Left and similar belong to the browser.
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }

    const targets: Partial<Record<string, number>> = {
      ArrowLeft: activeIndex - 1,
      ArrowRight: activeIndex + 1,
      Home: 0,
      End: total - 1,
    };
    const target = targets[event.key];

    if (target !== undefined) {
      event.preventDefault();
      goTo(target);
    }
  };

  if (total === 0) {
    return null;
  }

  const renderStack = (stackLayout: StackLayout) => {
    const mounted = getMountedRange(position, total, stackLayout);

    return (
      <div
        {...handlers}
        className={cn(
          '@container relative isolate h-[32rem] touch-pan-y',
          total > 1 && 'cursor-grab select-none',
          isDragging && 'cursor-grabbing',
        )}
      >
        {items.slice(mounted.start, mounted.end).map((item, slot) => {
          const index = mounted.start + slot;
          const isActive = index === activeIndex;
          // Until a drag settles on another card, any neighbor may open.
          const isOpening = isActive
            ? index !== originIndex
            : originIndex === activeIndex;

          return (
            <StackedCarouselCard
              key={getKey(item)}
              index={index}
              total={total}
              position={position}
              isActive={isActive}
              isOpening={isOpening}
              layout={stackLayout}
              title={getTitle(item)}
              onOpen={() => goTo(index)}
            >
              {renderPanel(item, { index, tone: getStackTone(index) })}
            </StackedCarouselCard>
          );
        })}
      </div>
    );
  };

  return (
    <div
      role="group"
      aria-roledescription="carrusel"
      aria-label={label}
      onKeyDown={handleKeyDown}
    >
      <div ref={stackRef}>
        {layout ? (
          renderStack(layout)
        ) : (
          <StackedCarouselStrip
            cards={items.map((item, index) => ({
              key: getKey(item),
              title: getTitle(item),
              content: renderPanel(item, { index, tone: getStackTone(index) }),
            }))}
            index={activeIndex}
            onIndexChange={handleStripChange}
          />
        )}
      </div>

      {total > 1 ? (
        <StackedCarouselControls
          index={activeIndex}
          titles={items.map(getTitle)}
          onChange={goTo}
        />
      ) : null}
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </div>
  );
};
