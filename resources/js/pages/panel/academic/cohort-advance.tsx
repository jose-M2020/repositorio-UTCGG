import { Head } from '@inertiajs/react';
import { CohortAdvanceContainer } from '@/features/cohort-advance';
import type {
  CohortAdvanceCareerOption,
  CohortAdvancePeriodOption,
} from '@/features/cohort-advance';

type PageProps = {
  academicPeriods: CohortAdvancePeriodOption[];
  careers: CohortAdvanceCareerOption[];
};

const CohortAdvancePage = ({ academicPeriods, careers }: PageProps) => (
  <>
    <Head title="Avance de cohorte" />
    <CohortAdvanceContainer academicPeriods={academicPeriods} careers={careers} />
  </>
);

export default CohortAdvancePage;