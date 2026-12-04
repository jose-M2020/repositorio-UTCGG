import { Head } from '@inertiajs/react';
import { CohortAdvanceContainer } from '@/features/cohort-advance';
import type {
  CohortAdvanceCareerOption,
  CohortAdvancePeriodOption,
  CohortAdvanceTab,
} from '@/features/cohort-advance';

type PageProps = {
  academicPeriods: CohortAdvancePeriodOption[];
  careers: CohortAdvanceCareerOption[];
  canAdvance: boolean;
  canImport: boolean;
  initialTab: CohortAdvanceTab;
};

const CohortAdvancePage = ({
  academicPeriods,
  careers,
  canAdvance,
  canImport,
  initialTab,
}: PageProps) => (
  <>
    <Head title="Avance de cohorte" />
    <CohortAdvanceContainer
      academicPeriods={academicPeriods}
      careers={careers}
      canAdvance={canAdvance}
      canImport={canImport}
      initialTab={initialTab}
    />
  </>
);

export default CohortAdvancePage;
