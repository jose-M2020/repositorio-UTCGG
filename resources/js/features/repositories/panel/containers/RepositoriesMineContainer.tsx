import { Link, usePage } from '@inertiajs/react';
import {
  create,
  mine,
  showByUser,
} from '@/actions/App/Http/Controllers/RepositoryController';
import { Button } from '@/shared/components/ui';
import { RepositoriesList } from '../../shared/components/RepositoriesList';
import {
  REPOSITORY_SCOPES,
  type PaginatedRepositories,
  type RepositoryScope,
} from '../../shared/types';

const SCOPE_COPY: Record<
  RepositoryScope,
  { label: string; description: string }
> = {
  [REPOSITORY_SCOPES.ALL]: {
    label: 'Todos',
    description: 'Todos los proyectos de la universidad.',
  },
  [REPOSITORY_SCOPES.MINE]: {
    label: 'Mis proyectos',
    description: 'Proyectos donde eres miembro.',
  },
  [REPOSITORY_SCOPES.ADVISED]: {
    label: 'Que asesoro',
    description: 'Proyectos donde eres asesor académico activo.',
  },
  [REPOSITORY_SCOPES.CAREER]: {
    label: 'De mis carreras',
    description: 'Proyectos de las carreras a las que perteneces.',
  },
};

type RepositoriesMineContainerProps = {
  repositories: PaginatedRepositories;
  scope: RepositoryScope;
  /** Only the ones the user can use. */
  scopes: RepositoryScope[];
};

export const RepositoriesMineContainer = ({
  repositories,
  scope,
  scopes,
}: RepositoriesMineContainerProps) => {
  const { auth, flash } = usePage().props;

  return (
    <main className="page-container space-y-6 py-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">
            {scopes.length > 1 ? 'Repositorios' : 'Mis repositorios'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {SCOPE_COPY[scope].description}
          </p>
        </div>
        {auth.can_create_repository ? (
          <Link href={create.url()}>
            <Button type="button">Nuevo</Button>
          </Link>
        ) : null}
      </header>

      {flash.status ? (
        <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          {flash.status}
        </p>
      ) : null}

      {scopes.length > 1 ? (
        <nav aria-label="Filtrar repositorios" className="flex flex-wrap gap-2">
          {scopes.map((option) => (
            <Button
              key={option}
              size="sm"
              variant={option === scope ? 'default' : 'outline'}
              nativeButton={false}
              render={
                <Link
                  href={mine.url({ query: { scope: option } })}
                  aria-current={option === scope ? 'page' : undefined}
                  preserveScroll
                />
              }
            >
              {SCOPE_COPY[option].label}
            </Button>
          ))}
        </nav>
      ) : null}

      <RepositoriesList
        repositories={repositories}
        hrefForItem={(slug) => showByUser.url(slug)}
      />
    </main>
  );
};
