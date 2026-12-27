import { index as candidatesIndex } from '@/actions/App/Http/Controllers/RepositoryCandidateController';
import { SelectionList } from '@/shared/components';
import { usePaginatedSearch } from '@/shared/hooks/use-paginated-search';
import { formatUserName } from '@/shared/lib';
import type { RepositoryCandidate } from '../../types/api';

export type CandidateFilters = {
  /** Only users enrolled in the period that have no project in it. */
  periodId?: number | null;
  career?: string | null;
  /** The project type has an open team: any career and term. */
  openTeam?: boolean;
  /** Not offered again; unless the team is open, the others share the term. */
  leadId?: number | null;
};

type CandidatePickerProps = {
  filters: CandidateFilters;
  label: string;
  name: string;
  selectedIds: number[];
  onSelectedChange: (ids: number[], items: RepositoryCandidate[]) => void;
  multiple?: boolean;
  max?: number;
  emptyText: string;
};

const candidatesUrl = ({
  periodId,
  career,
  openTeam,
  leadId,
}: CandidateFilters) =>
  candidatesIndex.url({
    query: {
      ...(periodId ? { project_period_id: periodId } : {}),
      ...(openTeam ? { open_team: 1 } : career ? { career } : {}),
      ...(leadId ? { lead_user_id: leadId } : {}),
    },
  });

/** Give it a `key` built from the filters so it starts over when they change. */
export const CandidatePicker = ({
  filters,
  label,
  name,
  selectedIds,
  onSelectedChange,
  multiple = false,
  max,
  emptyText,
}: CandidatePickerProps) => {
  const candidates = usePaginatedSearch<RepositoryCandidate>(
    candidatesUrl(filters),
  );

  return (
    <div className="space-y-2">
      <SelectionList
        label={label}
        items={candidates.items}
        getId={(candidate) => candidate.id}
        renderItem={(candidate) => (
          <>
            <span className="block truncate text-sm font-medium text-foreground">
              {formatUserName(candidate)}
            </span>
            <span className="block truncate text-xs text-muted-foreground">
              {[candidate.career_name, candidate.generation, candidate.email]
                .filter(Boolean)
                .join(' · ')}
            </span>
          </>
        )}
        searchPlaceholder="Buscar por nombre o correo"
        onSearchChange={candidates.search}
        loading={candidates.loading}
        hasMore={candidates.hasMore}
        onLoadMore={candidates.loadMore}
        emptyText={emptyText}
        selectedIds={selectedIds}
        onSelectedChange={(ids) => onSelectedChange(ids, candidates.items)}
        multiple={multiple}
        max={max}
        name={name}
        stickySearch={false}
      />
      {candidates.error ? (
        <p role="alert" className="text-sm text-destructive">
          {candidates.error}
        </p>
      ) : null}
    </div>
  );
};
