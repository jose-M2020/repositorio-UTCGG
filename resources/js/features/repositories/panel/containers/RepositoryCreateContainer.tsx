import { Link } from '@inertiajs/react';
import { FolderKanbanIcon, InfoIcon } from 'lucide-react';
import { mine } from '@/actions/App/Http/Controllers/RepositoryController';
import { overflowTabsPageHeader } from '@/shared/components/overflow-tabs';
import {
  Alert,
  AlertDescription,
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/shared/components/ui';
import {
  REPOSITORY_CREATE_MODES,
  type RepositoryCreateOptions,
} from '../types/api';
import { RepositoryCreateForm } from '../components/create/RepositoryCreateForm';

type RepositoryCreateContainerProps = {
  options: RepositoryCreateOptions;
};

export const RepositoryCreateContainer = ({
  options,
}: RepositoryCreateContainerProps) => {
  const notices =
    options.mode === REPOSITORY_CREATE_MODES.ACADEMIC ? options.notices : [];
  const canCreate =
    options.mode === REPOSITORY_CREATE_MODES.STAFF ||
    options.projects.length > 0;

  return (
    <main className="flex flex-1 flex-col">
      <header className={overflowTabsPageHeader}>
        <div className="page-container max-w-4xl space-y-1 py-6">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Nuevo proyecto
          </h1>
          <p className="text-sm text-muted-foreground">
            Se crea privado. Los archivos y los asesores se agregan después.
          </p>
        </div>
      </header>

      {/* A form is easier to read narrower than the tables of other pages. */}
      <div className="page-container max-w-4xl space-y-4 py-6">
        {canCreate ? (
          <>
            {notices.map((notice) => (
              <Alert key={notice}>
                <InfoIcon aria-hidden="true" />
                <AlertDescription>{notice}</AlertDescription>
              </Alert>
            ))}
            <RepositoryCreateForm options={options} />
          </>
        ) : (
          <Empty className="border border-border bg-card">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <FolderKanbanIcon aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle>No puedes crear un proyecto por ahora</EmptyTitle>
              {notices.map((notice) => (
                <EmptyDescription key={notice}>{notice}</EmptyDescription>
              ))}
            </EmptyHeader>
            <EmptyContent>
              <Button
                variant="outline"
                nativeButton={false}
                render={<Link href={mine.url()} />}
              >
                Volver a mis proyectos
              </Button>
            </EmptyContent>
          </Empty>
        )}
      </div>
    </main>
  );
};
