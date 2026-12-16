import type { ReactNode } from 'react';
import { cn } from 'cn';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/shared/components/ui';

type CurriculumEmptyStateProps = {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
  /** Smaller padding for nested cards (e.g. stage requirements). */
  compact?: boolean;
};

export const CurriculumEmptyState = ({
  icon,
  title,
  description,
  action,
  className,
  compact = false,
}: CurriculumEmptyStateProps) => {
  return (
    <Empty
      className={cn(
        'border border-dashed border-border',
        compact ? 'gap-3 rounded-none border-0 py-8' : 'py-10',
        className,
      )}
    >
      <EmptyHeader>
        <EmptyMedia variant="icon">{icon}</EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      {action ? <EmptyContent>{action}</EmptyContent> : null}
    </Empty>
  );
};
