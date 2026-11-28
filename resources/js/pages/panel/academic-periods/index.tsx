import { Head } from '@inertiajs/react';
import {
  AcademicPeriodsIndexContainer,
  type PaginatedAcademicPeriods,
} from '@/features/academic-periods';

type AcademicPeriodsIndexPageProps = {
  academicPeriods: PaginatedAcademicPeriods;
};

const AcademicPeriodsIndexPage = ({
  academicPeriods,
}: AcademicPeriodsIndexPageProps) => {
  return (
    <>
      <Head title="Periodos escolares" />
      <AcademicPeriodsIndexContainer academicPeriods={academicPeriods} />
    </>
  );
};

export default AcademicPeriodsIndexPage;
