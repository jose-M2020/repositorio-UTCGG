import { Head } from '@inertiajs/react';
import { CohortOverviewContainer } from '@/features/cohort-advance';
import type { CohortStatusOverview } from '@/features/cohort-advance';

type PageProps = {
  overview: CohortStatusOverview;
  canAdvance: boolean;
  canImport: boolean;
};

const CohortAdvanceOverviewPage = ({
  overview,
  canAdvance,
  canImport,
}: PageProps) => (
  <>
    <Head title="Avance de cohorte" />
    <CohortOverviewContainer
      overview={overview}
      canAdvance={canAdvance}
      canImport={canImport}
    />
  </>
);

export default CohortAdvanceOverviewPage;
