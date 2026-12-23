import { Head } from '@inertiajs/react';
import {
  RepositoryCreateContainer,
  type RepositoryCreateOptions,
} from '@/features/repositories';

type PageProps = {
  options: RepositoryCreateOptions;
};

const RepositoriesCreatePage = ({ options }: PageProps) => {
  return (
    <>
      <Head title="Nuevo repositorio" />
      <RepositoryCreateContainer options={options} />
    </>
  );
};

export default RepositoriesCreatePage;
