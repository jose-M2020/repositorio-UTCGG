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
      'sticky bottom-0 z-10 -mx-1 border-t border-slate-200 bg-white/95 px-1 py-3 backdrop-blur supports-backdrop-filter:bg-white/80 dark:border-slate-800 dark:bg-slate-950/95',
      className,
    )}
  >
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p
        className="text-sm text-slate-600 dark:text-slate-300"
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
