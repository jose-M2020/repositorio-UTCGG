import type { ReactNode } from 'react';
import { Info } from 'lucide-react';
import { cn } from 'cn';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/components/ui/tooltip';

export type FormFieldProps = {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  info?: ReactNode;
  required?: boolean;
  /** Keep the label for a11y but hide it visually (e.g. dense table cells). */
  hideLabel?: boolean;
  className?: string;
  children: ReactNode;
};

export const fieldDescribedBy = (
  id: string,
  options: { error?: string; hint?: string },
): string | undefined => {
  const parts = [
    options.hint ? `${id}-hint` : null,
    options.error ? `${id}-error` : null,
  ].filter(Boolean);

  return parts.length > 0 ? parts.join(' ') : undefined;
};

type FieldInfoTooltipProps = {
  label: string;
  children: ReactNode;
};

const FieldInfoTooltip = ({ label, children }: FieldInfoTooltipProps) => {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button
            type="button"
            className="inline-flex size-4 shrink-0 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={`Más información sobre ${label}`}
          />
        }
      >
        <Info className="size-3.5" aria-hidden="true" />
      </TooltipTrigger>
      <TooltipContent
        side="top"
        align="start"
        className="max-w-sm text-left leading-relaxed"
      >
        {children}
      </TooltipContent>
    </Tooltip>
  );
};

export const FormField = ({
  id,
  label,
  error,
  hint,
  info,
  required = false,
  hideLabel = false,
  className,
  children,
}: FormFieldProps) => {
  return (
    <div
      className={cn(
        'group/field space-y-2',
        hideLabel && 'space-y-0',
        className,
      )}
    >
      <div
        className={cn(
          'flex items-center gap-1.5',
          hideLabel && 'sr-only',
        )}
      >
        <label
          htmlFor={id}
          className="text-sm leading-none font-medium text-foreground peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
        >
          {label}
          {required ? (
            <span className="text-destructive" aria-hidden="true">
              {' '}
              *
            </span>
          ) : null}
        </label>
        {info ? <FieldInfoTooltip label={label}>{info}</FieldInfoTooltip> : null}
      </div>
      {children}
      {hint ? (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p
          id={`${id}-error`}
          className="text-[0.8rem] font-medium text-destructive"
          role="alert"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
};
