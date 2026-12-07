import type { ReactNode } from 'react';
import { cn } from 'cn';

type ConfigBlockProps = {
  index: string;
  title: string;
  description: string;
  children: ReactNode;
  trailing?: ReactNode;
  className?: string;
};

export const ConfigBlock = ({
  index,
  title,
  description,
  children,
  trailing,
  className,
}: ConfigBlockProps) => (
  <article
    className={cn(
      'flex flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6',
      className,
    )}
  >
    <header className="flex items-start justify-between gap-4">
      <div className="flex items-start gap-3">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-accent text-xs font-semibold tabular-nums text-accent-foreground">
          {index}
        </span>
        <div className="min-w-0 space-y-0.5">
          <h3 className="text-base font-semibold text-foreground">{title}</h3>
          <p className="text-sm text-muted-foreground text-pretty">
            {description}
          </p>
        </div>
      </div>
      {trailing}
    </header>
    {children}
  </article>
);
