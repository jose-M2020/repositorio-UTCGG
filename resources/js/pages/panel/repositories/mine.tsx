import { Head } from '@inertiajs/react';
import {
  RepositoriesMineContainer,
  type PaginatedRepositories,
  type RepositoryScope,
} from '@/features/repositories';

type PageProps = {
  repositories: PaginatedRepositories;
  scope: RepositoryScope;
  scopes: RepositoryScope[];
};

const RepositoriesMinePage = ({ repositories, scope, scopes }: PageProps) => {
  return (
    <>
      <Head title={scopes.length > 1 ? 'Repositorios' : 'Mis repositorios'} />
      <RepositoriesMineContainer
        repositories={repositories}
        scope={scope}
        scopes={scopes}
      />
    </>
  );
};

export default RepositoriesMinePage;
