import { Badge } from '@/shared/components/ui';
import type { ProjectPeriodItem } from '../../types';

const STATUS_CLASS: Record<ProjectPeriodItem['status'], string> = {
  draft:
    'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200',
  open: 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200',
  closed:
    'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-100',
};

type ProjectPeriodStatusBadgeProps = {
  status: ProjectPeriodItem['status'];
  label: string;
};

export const ProjectPeriodStatusBadge = ({
  status,
  label,
}: ProjectPeriodStatusBadgeProps) => {
  return (
    <Badge variant="outline" className={STATUS_CLASS[status]}>
      {label}
    </Badge>
  );
};
