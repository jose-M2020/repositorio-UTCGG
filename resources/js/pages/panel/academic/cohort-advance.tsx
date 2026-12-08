import { Head } from '@inertiajs/react';
import { CohortAdvanceContainer } from '@/features/cohort-advance';
import type {
  CohortAdvanceCareerOption,
  CohortAdvanceEntryGenerationOption,
  CohortAdvancePeriodOption,
  CohortAdvanceTab,
} from '@/features/cohort-advance';

type PageProps = {
  academicPeriods: CohortAdvancePeriodOption[];
  careers: CohortAdvanceCareerOption[];
  entryGenerations: CohortAdvanceEntryGenerationOption[];
  canAdvance: boolean;
  canImport: boolean;
  initialTab: CohortAdvanceTab;
};

const CohortAdvancePage = ({
  academicPeriods,
  careers,
  entryGenerations,
  canAdvance,
  canImport,
  initialTab,
}: PageProps) => (
  <>
    <Head title="Avance de cohorte" />
    <CohortAdvanceContainer
      academicPeriods={academicPeriods}
      careers={careers}
      entryGenerations={entryGenerations}
      canAdvance={canAdvance}
      canImport={canImport}
      initialTab={initialTab}
    />
  </>
);

export default CohortAdvancePage;
