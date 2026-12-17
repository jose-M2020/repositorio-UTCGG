import { cn } from 'cn';
import {
  ACADEMIC_STATUS_LABELS,
  type AcademicStatus,
} from '@/shared/types';

type AcademicStatusBadgeProps = {
  status: AcademicStatus | null | undefined;
  label?: string;
};

const STATUS_STYLES: Record<AcademicStatus, string> = {
  active: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
  temporary_leave: 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
  dropped: 'bg-rose-500/15 text-rose-700 dark:text-rose-400',
  graduated: 'bg-sky-500/15 text-sky-700 dark:text-sky-400',
  titled: 'bg-violet-500/15 text-violet-700 dark:text-violet-400',
};

export const AcademicStatusBadge = ({
  status,
  label,
}: AcademicStatusBadgeProps) => {
  if (!status) {
    return <span className="text-muted-foreground">—</span>;
  }

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium',
        STATUS_STYLES[status],
      )}
    >
      {label ?? ACADEMIC_STATUS_LABELS[status]}
    </span>
  );
};
