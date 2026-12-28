import type { RepositoryScope } from '../../../shared/types';
import { REPOSITORY_SCOPE_COPY } from '../../constants/repositoryScopes';
import { useRepositoryListFilters } from '../../hooks/useRepositoryListFilters';
import type {
  RepositoryListFilterOptions,
  RepositoryListFilters,
  RepositoryListPage,
} from '../../types/api';
import { RepositoryListEmpty } from './RepositoryListEmpty';
import { RepositoryListItem } from './RepositoryListItem';
import { RepositoryListPagination } from './RepositoryListPagination';
import { RepositoryListToolbar } from './RepositoryListToolbar';

type RepositoryListSectionProps = {
  scope: RepositoryScope;
  /** Projects in the scope before filters. */
  scopeTotal: number;
  repositories: RepositoryListPage;
  filters: RepositoryListFilters;
  filterOptions: RepositoryListFilterOptions;
};

export const RepositoryListSection = ({
  scope,
  scopeTotal,
  repositories,
  filters,
  filterOptions,
}: RepositoryListSectionProps) => {
  const { search, changeSearch, changeFilter, clearFilters } =
    useRepositoryListFilters(scope, filters);
  const hasFilters = Object.values(filters).some((value) => value !== '');

  return (
    <section aria-label="Listado de repositorios" className="space-y-4">
      {/* Nothing to narrow down with a single project. */}
      {scopeTotal > 1 || hasFilters ? (
        <RepositoryListToolbar
          search={search}
          filters={filters}
          options={filterOptions}
          hasFilters={hasFilters}
          onSearchChange={changeSearch}
          onFilterChange={changeFilter}
          onClear={clearFilters}
        />
      ) : null}

      <p
        role="status"
        className={
          hasFilters ? 'text-sm text-muted-foreground tabular-nums' : 'sr-only'
        }
      >
        {repositories.total} de {scopeTotal} repositorios
      </p>

      {repositories.data.length > 0 ? (
        <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
          {repositories.data.map((repository) => (
            <RepositoryListItem key={repository.id} repository={repository} />
          ))}
        </ul>
      ) : (
        <RepositoryListEmpty
          title={REPOSITORY_SCOPE_COPY[scope].emptyTitle}
          hasFilters={hasFilters}
          onClear={clearFilters}
        />
      )}

      <RepositoryListPagination page={repositories} />
    </section>
  );
};
