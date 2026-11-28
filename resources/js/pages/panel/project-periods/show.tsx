import { Head } from '@inertiajs/react';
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
  return (
    <>
      <Head title={`Periodo · ${props.period.display_name}`} />
      <ProjectPeriodShowContainer {...props} />
    </>
  );
};

export default ProjectPeriodShowPage;
