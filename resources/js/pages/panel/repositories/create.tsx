import { Head, setLayoutProps } from '@inertiajs/react';
import { mine } from '@/actions/App/Http/Controllers/RepositoryController';
import {
  RepositoryCreateContainer,
  type RepositoryCreateOptions,
} from '@/features/repositories';

type PageProps = {
  options: RepositoryCreateOptions;
};

const RepositoriesCreatePage = ({ options }: PageProps) => {
  setLayoutProps({
    breadcrumbs: [
      {
        label: options.mode === 'staff' ? 'Proyectos' : 'Mis proyectos',
        href: mine.url(),
      },
      { label: 'Nuevo proyecto' },
    ],
  });

  return (
    <>
      <Head title="Nuevo proyecto" />
      <RepositoryCreateContainer options={options} />
    </>
  );
};

export default RepositoriesCreatePage;
