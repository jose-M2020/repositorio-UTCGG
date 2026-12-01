import {
  AcademicPeriodsIndexContainer,
  type PaginatedAcademicPeriods,
} from '@/features/academic-periods';

type AcademicPeriodsIndexPageProps = {
  academicPeriods: PaginatedAcademicPeriods;
  existingCodes: string[];
};

const AcademicPeriodsIndexPage = ({
  academicPeriods,
  existingCodes,
}: AcademicPeriodsIndexPageProps) => {
  return (
    <>
      <title>Periodos escolares</title>
      <AcademicPeriodsIndexContainer
        academicPeriods={academicPeriods}
        existingCodes={existingCodes}
      />
    </>
  );
};

export default AcademicPeriodsIndexPage;
