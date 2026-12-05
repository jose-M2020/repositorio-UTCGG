import { cn } from 'cn';
import type { ReviewStats, ReviewStatusFilter } from '../utils/reviewStats';

type ReviewSummaryStatsProps = {
  stats: ReviewStats;
  activeFilter: ReviewStatusFilter;
  onFilterChange: (filter: ReviewStatusFilter) => void;
};

const ITEMS: Array<{
  key: ReviewStatusFilter;
  label: string;
  getValue: (stats: ReviewStats) => number;
}> = [
  {
    key: 'will_update',
    label: 'se actualizarán',
    getValue: (stats) => stats.willUpdate,
  },
  {
    key: 'needs_decision',
    label: 'requieren decisión',
    getValue: (stats) => stats.needsDecision,
  },
  {
    key: 'skipped',
    label: 'omitidos',
    getValue: (stats) => stats.skipped,
  },
  {
    key: 'without_anchor',
    label: 'sin cuatrimestre/periodo',
    getValue: (stats) => stats.withoutAnchor,
  },
];

export const ReviewSummaryStats = ({
  stats,
  activeFilter,
  onFilterChange,
}: ReviewSummaryStatsProps) => (
  <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 md:grid md:grid-cols-4 md:overflow-visible">
    {ITEMS.map((item) => {
      const value = item.getValue(stats);
      const isActive = activeFilter === item.key;

      return (
        <button
          key={item.key}
          type="button"
          onClick={() =>
            onFilterChange(isActive ? 'all' : item.key)
          }
          className={cn(
            'min-w-[9.5rem] shrink-0 rounded-xl border px-3 py-3 text-left transition-colors md:min-w-0',
            isActive
              ? 'border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900'
              : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700',
          )}
          aria-pressed={isActive}
        >
          <span className="block text-2xl font-semibold tabular-nums">
            {value}
          </span>
          <span
            className={cn(
              'mt-0.5 block text-xs',
              isActive
                ? 'text-white/80 dark:text-slate-700'
                : 'text-slate-500 dark:text-slate-400',
            )}
          >
            {item.label}
          </span>
        </button>
      );
    })}
  </div>
);
