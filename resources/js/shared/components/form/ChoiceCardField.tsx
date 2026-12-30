import type { ReactNode } from 'react';
import { cn } from 'cn';
import {
  RadioGroup,
  RadioGroupItem,
} from '@/shared/components/ui/radio-group';

export type ChoiceCardOption<T extends string = string> = {
  value: T;
  label: string;
  description?: string;
  badge?: ReactNode;
  disabled?: boolean;
};

export type ChoiceCardFieldProps<T extends string = string> = {
  name: string;
  value: T;
  onValueChange: (value: T) => void;
  options: readonly ChoiceCardOption<T>[];
  legend?: string;
  legendVisuallyHidden?: boolean;
  /** Three go in a row or, without room for it, one below the other. */
  columns?: 1 | 2 | 3;
  disabled?: boolean;
  error?: string;
  className?: string;
};

export const ChoiceCardField = <T extends string>({
  name,
  value,
  onValueChange,
  options,
  legend,
  legendVisuallyHidden = true,
  columns = 2,
  disabled = false,
  error,
  className,
}: ChoiceCardFieldProps<T>) => {
  const errorId = error ? `${name}-error` : undefined;

  return (
    <fieldset className={cn('min-w-0', className)} disabled={disabled}>
      {legend ? (
        <legend
          className={cn(
            'mb-2 text-sm font-medium text-foreground',
            legendVisuallyHidden && 'sr-only',
          )}
        >
          {legend}
        </legend>
      ) : null}

      <div className="@container">
        <RadioGroup
          name={name}
          value={value}
          onValueChange={(next) => {
            if (typeof next === 'string') {
              onValueChange(next as T);
            }
          }}
          disabled={disabled}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={errorId}
          className={cn(
            'grid gap-3',
            columns === 2 && 'sm:grid-cols-2',
            columns === 3 && '@lg:grid-cols-3',
          )}
        >
          {options.map((option) => (
            <label
              key={option.value}
              className={cn(
                'relative flex cursor-pointer gap-3 rounded-lg border-2 border-border bg-card p-4 text-sm transition-colors',
                'hover:border-primary/35',
                'has-data-checked:border-primary has-data-checked:bg-muted/60',
                'has-focus-visible:ring-3 has-focus-visible:ring-ring/50',
                'has-disabled:cursor-not-allowed has-disabled:opacity-50',
              )}
            >
              <RadioGroupItem
                value={option.value}
                disabled={option.disabled || disabled}
                aria-label={option.label}
                className="mt-0.5"
              />
              <span className="min-w-0 space-y-1.5">
                <span className="block font-semibold text-foreground">
                  {option.label}
                </span>
                {option.description ? (
                  <span className="block text-xs leading-relaxed text-muted-foreground text-pretty">
                    {option.description}
                  </span>
                ) : null}
                {option.badge != null ? (
                  <span
                    className={cn(
                      'mt-1 inline-flex w-fit rounded px-2 py-0.5 font-mono text-[11px]',
                      option.value === value
                        ? 'bg-accent text-accent-foreground'
                        : 'bg-muted text-muted-foreground',
                    )}
                  >
                    {option.badge}
                  </span>
                ) : null}
              </span>
            </label>
          ))}
        </RadioGroup>
      </div>

      {error ? (
        <p
          id={errorId}
          className="mt-2 text-[0.8rem] font-medium text-destructive"
          role="alert"
        >
          {error}
        </p>
      ) : null}
    </fieldset>
  );
};
