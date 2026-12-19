import { Head, setLayoutProps } from '@inertiajs/react';
import { mine } from '@/actions/App/Http/Controllers/RepositoryController';
import {
  RepositoryManageContainer,
  type EligibleAdvisorOption,
  type Repository,
  type RepositoryCareerOption,
  type RepositoryLookups,
} from '@/features/repositories';

type PageProps = {
  repository: Repository;
  lookups: RepositoryLookups;
  eligibleAdvisors?: EligibleAdvisorOption[];
  careerOptions?: RepositoryCareerOption[];
};

const RepositoriesManagePage = ({
  repository,
  lookups,
  eligibleAdvisors = [],
  careerOptions = [],
}: PageProps) => {
  setLayoutProps({
    breadcrumbs: [
      { label: 'Mis proyectos', href: mine.url() },
      { label: repository.title },
    ],
  });

  return (
    <>
      <Head title={`Gestionar · ${repository.title}`} />
      <RepositoryManageContainer
        repository={repository}
        lookups={lookups}
        eligibleAdvisors={eligibleAdvisors}
        careerOptions={careerOptions}
      />
    </>
  );
};

export default RepositoriesManagePage;
