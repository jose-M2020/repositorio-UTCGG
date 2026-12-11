import type { CohortOverviewRowStatus } from '../utils/cohortOverview';

export type OverviewStatusBadgeConfig = {
  variant: 'outline' | 'secondary' | 'destructive';
  className?: string;
};

export const OVERVIEW_STATUS_BADGES: Record<
  CohortOverviewRowStatus,
  OverviewStatusBadgeConfig
> = {
  up_to_date: {
    variant: 'outline',
    className:
      'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300',
  },
  pending: {
    variant: 'outline',
    className:
      'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200',
  },
  partial: {
    variant: 'outline',
    className:
      'border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-200',
  },
  behind: {
    variant: 'destructive',
  },
  no_anchor: {
    variant: 'secondary',
    className:
      'bg-gray-300 text-gray-800 dark:bg-gray-700/40 dark:text-gray-200',
  },
  unknown: {
    variant: 'secondary',
    className:
      'bg-gray-300 text-gray-800 dark:bg-gray-700/40 dark:text-gray-200',
  },
};
