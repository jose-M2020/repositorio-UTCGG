import { Head } from '@inertiajs/react';
import {
  RepositoryManageContainer,
  type EligibleAdvisorOption,
  type Repository,
  type RepositoryCareerOption,
} from '@/features/repositories';

type PageProps = {
  repository: Repository;
  eligibleAdvisors?: EligibleAdvisorOption[];
  careerOptions?: RepositoryCareerOption[];
};

const RepositoriesManagePage = ({
  repository,
  eligibleAdvisors = [],
  careerOptions = [],
}: PageProps) => {
  return (
    <>
      <Head title={`Gestionar · ${repository.title}`} />
      <RepositoryManageContainer
        repository={repository}
        eligibleAdvisors={eligibleAdvisors}
        careerOptions={careerOptions}
      />
    </>
  );
};

export default RepositoriesManagePage;
