import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from '@/shared/components/ui';
import { cn } from '@/shared/lib/cn';

type StackedCarouselControlsProps = {
  index: number;
  titles: string[];
  onChange: (index: number) => void;
};

/** With more cards the segments are too thin to press, so a bar replaces them. */
const MAX_SEGMENTS = 12;

/** Outlined, because moving between cards is not the main action. */
const BUTTON_CLASS = 'size-11 rounded-full border-muted-foreground';
/** Quieter at the ends, but still easy to see. */
const END_CLASS =
  'cursor-not-allowed border-dashed bg-transparent text-muted-foreground hover:bg-transparent hover:text-muted-foreground';

export const StackedCarouselControls = ({
  index,
  titles,
  onChange,
}: StackedCarouselControlsProps) => {
  const total = titles.length;
  const isFirst = index === 0;
  const isLast = index === total - 1;

  return (
    <div className="mt-5">
      {total <= MAX_SEGMENTS ? (
        <div role="group" aria-label="Elegir tarjeta" className="flex gap-1.5">
          {titles.map((title, segment) => (
            <button
              // The list of titles can repeat; the position cannot.
              key={segment}
              type="button"
              aria-label={`Ir a ${segment + 1} de ${total}: ${title}`}
              aria-current={segment === index || undefined}
              onClick={() => onChange(segment)}
              className="group/segment flex h-11 min-w-0 flex-1 cursor-pointer items-center rounded-lg focus-visible:outline-2 focus-visible:outline-ring"
            >
              <span
                className={cn(
                  'w-full rounded-full transition-colors motion-reduce:transition-none',
                  segment === index
                    ? 'h-2 bg-primary'
                    : 'h-1 bg-muted-foreground/70 group-hover/segment:bg-primary',
                )}
              />
            </button>
          ))}
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="my-5 h-1 overflow-hidden rounded-full bg-border"
        >
          <div
            style={{ width: `${((index + 1) / total) * 100}%` }}
            className="h-full rounded-full bg-primary"
          />
        </div>
      )}

      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground tabular-nums">
          <span className="text-base font-semibold text-foreground">
            {index + 1}
          </span>{' '}
          de {total}
        </p>
        {/* aria-disabled keeps the focus on the button when it reaches an end. */}
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Anterior"
            aria-disabled={isFirst}
            onClick={() => onChange(index - 1)}
            className={cn(BUTTON_CLASS, isFirst && END_CLASS)}
          >
            <ArrowLeft className="size-5" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Siguiente"
            aria-disabled={isLast}
            onClick={() => onChange(index + 1)}
            className={cn(BUTTON_CLASS, isLast && END_CLASS)}
          >
            <ArrowRight className="size-5" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  );
};
