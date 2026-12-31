import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';
import {
  getCardBox,
  getContentOpacity,
  getPanelWidth,
  toCssLength,
} from './geometry';
import { getStackTone } from './tones';
import type { StackLayout } from './types';

const twoDigits = (value: number) => String(value).padStart(2, '0');

type StackedCarouselCardProps = {
  index: number;
  total: number;
  /** Open card, with decimals while the stack moves. */
  position: number;
  isActive: boolean;
  /** Opening or about to, rather than closing; only matters mid-move. */
  isOpening: boolean;
  layout: StackLayout;
  title: string;
  onOpen: () => void;
  children: ReactNode;
};

export const StackedCarouselCard = ({
  index,
  total,
  position,
  isActive,
  isOpening,
  layout,
  title,
  onOpen,
  children,
}: StackedCarouselCardProps) => {
  const box = getCardBox(index, position, total, layout);
  const opacity = getContentOpacity(index, position, isOpening);
  // Content holds on to the outer edge of its side of the stack.
  const side = index < position ? 'left-0' : 'right-0';

  return (
    <div
      role="group"
      aria-roledescription="tarjeta"
      aria-label={`${index + 1} de ${total}: ${title}`}
      data-active={isActive || undefined}
      tabIndex={-1}
      style={{
        left: toCssLength(box.left),
        width: toCssLength(box.width),
        height: `calc(100% - ${box.drop}rem)`,
        visibility: box.visible ? 'visible' : 'hidden',
        zIndex: box.layer,
      }}
      className={cn(
        'group/card absolute bottom-0 overflow-hidden rounded-3xl shadow-[0_0_24px_rgb(0_0_0/0.18)] transition-[translate,box-shadow] duration-200 outline-none motion-reduce:transition-none',
        !isActive &&
          'hover:shadow-[0_0_32px_rgb(0_0_0/0.32)] motion-safe:hover:-translate-y-2',
        getStackTone(index).surface,
      )}
    >
      {/* Always as wide as when open, so the text never rewraps midway. */}
      <div
        inert={!isActive}
        style={{
          width: toCssLength(getPanelWidth(total, layout), 'cqw'),
          opacity: opacity.panel,
        }}
        className={cn(
          '@container absolute inset-y-0 group-focus-visible/card:outline-2 group-focus-visible/card:-outline-offset-6 group-focus-visible/card:outline-current',
          side,
        )}
      >
        {children}
      </div>

      <button
        type="button"
        onClick={onOpen}
        inert={isActive}
        aria-label={`Abrir ${index + 1} de ${total}: ${title}`}
        style={{ width: `${layout.peek}rem`, opacity: opacity.title }}
        className={cn(
          'absolute inset-y-0 flex cursor-pointer flex-col gap-3 px-3 pt-8 pb-5 text-left underline-offset-4 group-hover/card:underline focus-visible:outline-2 focus-visible:-outline-offset-6 focus-visible:outline-current',
          isActive && 'pointer-events-none',
          side,
        )}
      >
        <span className="flex items-baseline leading-none tabular-nums">
          <span className="text-xl leading-none font-semibold">
            {twoDigits(index + 1)}
          </span>
          <span className="text-sm leading-none">/{twoDigits(total)}</span>
        </span>
        <span className="line-clamp-4 max-w-full text-sm leading-snug font-medium hyphens-none">
          {title}
        </span>
      </button>
    </div>
  );
};
