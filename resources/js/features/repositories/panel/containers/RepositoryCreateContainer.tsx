import {
  Alert,
  AlertDescription,
  Empty,
  EmptyDescription,
  EmptyHeader,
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
  const notices = options.mode === REPOSITORY_CREATE_MODES.ACADEMIC ? options.notices : [];
  const canCreate =
    options.mode === REPOSITORY_CREATE_MODES.STAFF ||
    options.projects.length > 0;

  return (
    <main className="page-container space-y-6 py-8">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Crear nuevo repositorio
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          El repositorio se crea privado. Los asesores se agregan después desde
          la gestión del proyecto.
        </p>
      </header>

      {canCreate ? (
        <>
          {notices.map((notice) => (
            <Alert key={notice}>
              <AlertDescription>{notice}</AlertDescription>
            </Alert>
          ))}
          <RepositoryCreateForm options={options} />
        </>
      ) : (
        <Empty className="border border-border bg-card">
          <EmptyHeader>
            <EmptyTitle>No puedes crear un repositorio por ahora</EmptyTitle>
            {notices.map((notice) => (
              <EmptyDescription key={notice}>{notice}</EmptyDescription>
            ))}
          </EmptyHeader>
        </Empty>
      )}
    </main>
  );
};
