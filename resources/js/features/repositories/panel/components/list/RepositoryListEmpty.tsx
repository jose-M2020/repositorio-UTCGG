import { FolderKanban, SearchX } from 'lucide-react';
import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/shared/components/ui';

type RepositoryListEmptyProps = {
  /** Shown when the scope itself has no projects. */
  title: string;
  hasFilters: boolean;
  onClear: () => void;
};

export const RepositoryListEmpty = ({
  title,
  hasFilters,
  onClear,
}: RepositoryListEmptyProps) => {
  return (
    <Empty className="border border-border bg-card py-12">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          {hasFilters ? <SearchX /> : <FolderKanban />}
        </EmptyMedia>
        <EmptyTitle>
          {hasFilters ? 'Ningún repositorio coincide' : title}
        </EmptyTitle>
        {hasFilters ? (
          <EmptyDescription>
            Prueba con otra búsqueda o quita los filtros.
          </EmptyDescription>
        ) : null}
      </EmptyHeader>
      {hasFilters ? (
        <EmptyContent>
          <Button type="button" variant="outline" onClick={onClear}>
            Limpiar filtros
          </Button>
        </EmptyContent>
      ) : null}
    </Empty>
  );
};
