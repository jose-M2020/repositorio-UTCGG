import { Head } from '@inertiajs/react';
import {
  ProjectPeriodsIndexContainer,
  type AcademicPeriodOption,
  type PaginatedProjectPeriods,
  type ProjectTypeOption,
} from '@/features/project-periods';

type PageProps = {
  periods: PaginatedProjectPeriods;
  projectTypes: ProjectTypeOption[];
  academicPeriods: AcademicPeriodOption[];
  defaultAdvisorCapacity: number;
};

const ProjectPeriodsIndexPage = ({
  periods,
  projectTypes,
  academicPeriods,
  defaultAdvisorCapacity,
}: PageProps) => {
  return (
    <>
      <Head title="Periodos de proyecto" />
      <ProjectPeriodsIndexContainer
        periods={periods}
        projectTypes={projectTypes}
        academicPeriods={academicPeriods}
        defaultAdvisorCapacity={defaultAdvisorCapacity}
      />
    </>
  );
};

export default ProjectPeriodsIndexPage;
