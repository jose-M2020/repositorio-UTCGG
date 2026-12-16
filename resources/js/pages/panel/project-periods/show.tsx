import { Head, setLayoutProps } from '@inertiajs/react';
import { index } from '@/actions/App/Http/Controllers/ProjectPeriodController';
import {
  ProjectPeriodShowContainer,
  type AcademicPeriodOption,
  type CareerOption,
  type EligibleAdvisor,
  type PeriodCapacity,
  type PeriodCoverage,
  type PeriodParticipant,
  type ProjectPeriodItem,
} from '@/features/project-periods';

type PageProps = {
  period: ProjectPeriodItem;
  participants: PeriodParticipant[];
  capacities: PeriodCapacity[];
  eligibleAdvisors: EligibleAdvisor[];
  coverage: PeriodCoverage;
  careers: CareerOption[];
  academicPeriods: AcademicPeriodOption[];
  defaultAdvisorCapacity: number;
};

const ProjectPeriodShowPage = (props: PageProps) => {
  setLayoutProps({
    breadcrumbs: [
      { label: 'Periodos de proyecto', href: index.url() },
      { label: props.period.display_name },
    ],
  });

  return (
    <>
      <Head title={`Periodo · ${props.period.display_name}`} />
      <ProjectPeriodShowContainer {...props} />
    </>
  );
};

export default ProjectPeriodShowPage;
