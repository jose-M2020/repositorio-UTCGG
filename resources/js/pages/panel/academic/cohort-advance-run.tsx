import { Head, setLayoutProps } from '@inertiajs/react';
import { CohortAdvanceContainer } from '@/features/cohort-advance';
import type {
  CohortAdvanceCareerOption,
  CohortAdvanceEntryGenerationOption,
  CohortAdvancePeriodOption,
  CohortAdvanceTab,
} from '@/features/cohort-advance';
import { index as cohortAdvanceIndex } from '@/routes/academic/cohort-advance';

type PageProps = {
  academicPeriods: CohortAdvancePeriodOption[];
  careers: CohortAdvanceCareerOption[];
  entryGenerations: CohortAdvanceEntryGenerationOption[];
  canAdvance: boolean;
  canImport: boolean;
  initialTab: CohortAdvanceTab;
  initialCareerIds: number[];
  initialEntryPeriodIds: number[];
};

const CohortAdvanceRunPage = ({
  academicPeriods,
  careers,
  entryGenerations,
  canAdvance,
  canImport,
  initialTab,
  initialCareerIds,
  initialEntryPeriodIds,
}: PageProps) => {
  setLayoutProps({
    breadcrumbs: [
      { label: 'Avance de cohorte', href: cohortAdvanceIndex.url() },
      { label: 'Ejecutar' },
    ],
  });

  return (
    <>
      <Head title="Ejecutar avance de cohorte" />
      <CohortAdvanceContainer
        academicPeriods={academicPeriods}
        careers={careers}
        entryGenerations={entryGenerations}
        canAdvance={canAdvance}
        canImport={canImport}
        initialTab={initialTab}
        initialCareerIds={initialCareerIds}
        initialEntryPeriodIds={initialEntryPeriodIds}
      />
    </>
  );
};

export default CohortAdvanceRunPage;
