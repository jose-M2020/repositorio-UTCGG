import type { ReactNode } from 'react';
import { cn } from 'cn';

type StickyActionBarProps = {
  summary: ReactNode;
  children: ReactNode;
  className?: string;
};

export const StickyActionBar = ({
  summary,
  children,
  className,
}: StickyActionBarProps) => (
  <div
    className={cn(
      'sticky bottom-0 z-10 -mx-1 border-t border-border bg-background/95 px-1 py-3.5 shadow-[0_-8px_24px_-16px_rgba(0,0,0,0.25)] backdrop-blur supports-backdrop-filter:bg-background/85',
      className,
    )}
  >
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card px-4 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <p
        className="text-sm text-muted-foreground"
        aria-live="polite"
      >
        {summary}
      </p>
      <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:justify-end">
        {children}
      </div>
    </div>
  </div>
);
