import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from 'cn';
import { Button } from '@/shared/components/ui/button';

/** Short Spanish labels for a 12-month grid (0 = January). */
export const MONTH_CALENDAR_SHORT_LABELS = [
  'Ene',
  'Feb',
  'Mar',
  'Abr',
  'May',
  'Jun',
  'Jul',
  'Ago',
  'Sep',
  'Oct',
  'Nov',
  'Dic',
] as const;

export type MonthCalendarValue = {
  /** Full calendar year. */
  year: number;
  /** 0-based month index (Date#getMonth). */
  month: number;
};

export type MonthCalendarProps = {
  selected?: MonthCalendarValue | null;
  onSelect: (value: MonthCalendarValue) => void;
  /** Disable specific months (0–11). */
  disabledMonths?: readonly number[];
  /** Or a predicate; runs in addition to `disabledMonths`. */
  isMonthDisabled?: (month: number, year: number) => boolean;
  fromYear?: number;
  toYear?: number;
  disabled?: boolean;
  monthLabels?: readonly string[];
  className?: string;
  'aria-label'?: string;
};

const clampYear = (year: number, fromYear: number, toYear: number): number =>
  Math.min(toYear, Math.max(fromYear, year));

const defaultViewYear = (fromYear: number, toYear: number): number =>
  clampYear(new Date().getFullYear(), fromYear, toYear);

export const MonthCalendar = ({
  selected = null,
  onSelect,
  disabledMonths = [],
  isMonthDisabled,
  fromYear = 2018,
  toYear = 2035,
  disabled = false,
  monthLabels = MONTH_CALENDAR_SHORT_LABELS,
  className,
  'aria-label': ariaLabel,
}: MonthCalendarProps) => {
  const [viewYear, setViewYear] = useState(() =>
    selected
      ? clampYear(selected.year, fromYear, toYear)
      : defaultViewYear(fromYear, toYear),
  );

  const canGoPrev = viewYear > fromYear;
  const canGoNext = viewYear < toYear;
  const disabledMonthSet = new Set(disabledMonths);

  const handlePrevYear = () => {
    if (!canGoPrev) {
      return;
    }
    setViewYear((year) => year - 1);
  };

  const handleNextYear = () => {
    if (!canGoNext) {
      return;
    }
    setViewYear((year) => year + 1);
  };

  const isSelectable = (monthIndex: number): boolean => {
    if (disabledMonthSet.has(monthIndex)) {
      return false;
    }

    if (isMonthDisabled?.(monthIndex, viewYear)) {
      return false;
    }

    return true;
  };

  const handleMonthSelect = (monthIndex: number) => {
    if (!isSelectable(monthIndex)) {
      return;
    }

    onSelect({ year: viewYear, month: monthIndex });
  };

  return (
    <div
      data-slot="month-calendar"
      className={cn(
        'rounded-lg border border-border bg-background p-3',
        className,
      )}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={handlePrevYear}
          disabled={disabled || !canGoPrev}
          aria-label="Año anterior"
        >
          <ChevronLeft aria-hidden="true" />
        </Button>

        <p
          className="text-sm font-semibold tabular-nums text-foreground"
          aria-live="polite"
        >
          {viewYear}
        </p>

        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={handleNextYear}
          disabled={disabled || !canGoNext}
          aria-label="Año siguiente"
        >
          <ChevronRight aria-hidden="true" />
        </Button>
      </div>

      <div
        className="grid grid-cols-4 gap-1.5"
        role="listbox"
        aria-label={ariaLabel ?? `Meses de ${viewYear}`}
        aria-disabled={disabled || undefined}
      >
        {monthLabels.map((monthLabel, monthIndex) => {
          const selectable = isSelectable(monthIndex);
          const isSelected = selected?.year === viewYear && selected.month === monthIndex;

          return (
            <Button
              key={`${monthLabel}-${monthIndex}`}
              type="button"
              role="option"
              aria-selected={isSelected}
              aria-disabled={!selectable || disabled}
              variant={isSelected ? 'default' : 'ghost'}
              size="sm"
              disabled={disabled || !selectable}
              onClick={() => handleMonthSelect(monthIndex)}
              className={cn(
                'h-9 w-full px-0 font-medium',
                !selectable && 'opacity-35',
                selectable && !isSelected && 'text-foreground hover:bg-muted',
              )}
            >
              {monthLabel}
            </Button>
          );
        })}
      </div>
    </div>
  );
};
