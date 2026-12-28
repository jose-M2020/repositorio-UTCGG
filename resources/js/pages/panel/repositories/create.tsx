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
      <Head title="Nuevo proyecto" />
      <RepositoryCreateContainer options={options} />
    </>
  );
};

export default RepositoriesCreatePage;
