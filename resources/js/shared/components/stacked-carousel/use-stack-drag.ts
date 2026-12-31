import { useRef, useState, type MouseEvent, type PointerEvent } from 'react';

type DragStart = {
  pointerId: number;
  x: number;
  y: number;
  time: number;
  /** Where the stack was, maybe still moving. */
  position: number;
  /** Pixels that move the stack by one card. */
  cardDistance: number;
};

type UseStackDragOptions = {
  activeIndex: number;
  /** Open card, with decimals while the stack moves. */
  position: number;
  total: number;
  onDragStart: () => void;
  onDrag: (position: number) => void;
  /** Card to settle on; the same one when the drag was too short. */
  onRelease: (index: number) => void;
};

const DRAG_THRESHOLD_PX = 8;
const MAX_CARD_DISTANCE_PX = 420;
const MAX_CARDS_PER_DRAG = 2;
/** Fraction of a card that is enough to move on when released. */
const RELEASE_THRESHOLD = 0.18;
const FLICK_MS = 300;
const FLICK_PX = 30;

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(value, max));

/** Mouse drag and touch swipe; vertical gestures stay with the page scroll. */
export const useStackDrag = ({
  activeIndex,
  position,
  total,
  onDragStart,
  onDrag,
  onRelease,
}: UseStackDragOptions) => {
  const startRef = useRef<DragStart | null>(null);
  const draggedRef = useRef(false);
  const [isDragging, setIsDragging] = useState(false);

  /** Cards moved so far, with decimals. */
  const movedCards = (start: DragStart, x: number) =>
    clamp(
      (start.x - x) / start.cardDistance,
      Math.max(-MAX_CARDS_PER_DRAG, -start.position),
      Math.min(MAX_CARDS_PER_DRAG, total - 1 - start.position),
    );

  const finish = (index: number) => {
    startRef.current = null;
    setIsDragging(false);

    if (draggedRef.current) {
      onRelease(index);
    }
  };

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    draggedRef.current = false;

    if (event.button !== 0 || !event.isPrimary || total < 2) {
      return;
    }

    startRef.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      time: event.timeStamp,
      position,
      cardDistance: Math.min(
        event.currentTarget.clientWidth * 0.6,
        MAX_CARD_DISTANCE_PX,
      ),
    };
  };

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const start = startRef.current;

    if (!start || start.pointerId !== event.pointerId) {
      return;
    }

    // Released outside before the drag began.
    if (event.buttons === 0) {
      finish(activeIndex);
      return;
    }

    if (!draggedRef.current) {
      const deltaX = Math.abs(event.clientX - start.x);
      const deltaY = Math.abs(event.clientY - start.y);

      if (deltaX < DRAG_THRESHOLD_PX || deltaX <= deltaY) {
        return;
      }

      draggedRef.current = true;
      setIsDragging(true);
      onDragStart();
      event.currentTarget.setPointerCapture(event.pointerId);
    }

    onDrag(start.position + movedCards(start, event.clientX));
  };

  const onPointerUp = (event: PointerEvent<HTMLElement>) => {
    const start = startRef.current;

    if (!start || start.pointerId !== event.pointerId) {
      return;
    }

    const moved = movedCards(start, event.clientX);
    const isFlick =
      event.timeStamp - start.time < FLICK_MS &&
      Math.abs(event.clientX - start.x) > FLICK_PX;
    const movesOn =
      moved !== 0 && (isFlick || Math.abs(moved) > RELEASE_THRESHOLD);
    const cards = movesOn ? Math.max(1, Math.round(Math.abs(moved))) : 0;

    finish(activeIndex + Math.sign(moved) * cards);
  };

  /** The click that ends a drag must not open a card or follow a link. */
  const onClickCapture = (event: MouseEvent<HTMLElement>) => {
    // Keyboard clicks have no detail and never come from a drag.
    if (draggedRef.current && event.detail > 0) {
      event.preventDefault();
      event.stopPropagation();
    }

    draggedRef.current = false;
  };

  return {
    isDragging,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: () => finish(activeIndex),
      onClickCapture,
      // Native link and image dragging would cancel the pointer.
      onDragStart: (event: MouseEvent<HTMLElement>) => event.preventDefault(),
    },
  };
};
