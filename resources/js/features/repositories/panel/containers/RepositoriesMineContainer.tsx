import { Link, router, usePage } from '@inertiajs/react';
import { cn } from 'cn';
import { Plus } from 'lucide-react';
import {
  create,
  mine,
} from '@/actions/App/Http/Controllers/RepositoryController';
import {
  OverflowTabs,
  overflowTabsPageHeader,
} from '@/shared/components/overflow-tabs';
import { Button } from '@/shared/components/ui';
import type { RepositoryScope } from '../../shared/types';
import { RepositoryListSection } from '../components/list/RepositoryListSection';
import { REPOSITORY_SCOPE_COPY } from '../constants/repositoryScopes';
import type {
  RepositoryListFilterOptions,
  RepositoryListFilters,
  RepositoryListPage,
  RepositoryScopeTotal,
} from '../types/api';

export type RepositoriesMineContainerProps = {
  repositories: RepositoryListPage;
  scope: RepositoryScope;
  /** Only the ones the user can use. */
  scopes: RepositoryScopeTotal[];
  filters: RepositoryListFilters;
  filterOptions: RepositoryListFilterOptions;
};

export const RepositoriesMineContainer = ({
  repositories,
  scope,
  scopes,
  filters,
  filterOptions,
}: RepositoriesMineContainerProps) => {
  const { auth } = usePage().props;
  const hasScopes = scopes.length > 1;

  return (
    <main className="flex flex-1 flex-col">
      <header className={overflowTabsPageHeader}>
        <div className={cn('page-container space-y-4 pt-8', !hasScopes && 'pb-6')}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                {hasScopes ? 'Repositorios' : 'Mis repositorios'}
              </h1>
              <p className="text-sm text-muted-foreground">
                {REPOSITORY_SCOPE_COPY[scope].description}
              </p>
            </div>
            {auth.can_create_repository ? (
              <Button
                size="lg"
                nativeButton={false}
                render={<Link href={create.url()} />}
              >
                <Plus aria-hidden="true" />
                Nuevo repositorio
              </Button>
            ) : null}
          </div>
          {hasScopes ? (
            <OverflowTabs
              value={scope}
              // Each change is a visit: arrows only move the focus.
              activationMode="manual"
              onValueChange={(next) =>
                router.get(mine.url({ query: { scope: next } }))
              }
              aria-label="Repositorios que puedes consultar"
              items={scopes.map(({ value, total }) => ({
                value,
                label: REPOSITORY_SCOPE_COPY[value].label,
                badge: total,
              }))}
            />
          ) : null}
        </div>
      </header>

      <div className="page-container py-6">
        <RepositoryListSection
          key={scope}
          scope={scope}
          scopeTotal={scopes.find((item) => item.value === scope)?.total ?? 0}
          repositories={repositories}
          filters={filters}
          filterOptions={filterOptions}
        />
      </div>
    </main>
  );
};
