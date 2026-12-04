import { useState } from 'react';
import { CohortAdvancePanel } from '../components/CohortAdvancePanel';
import { TermImportPanel } from '../components/TermImportPanel';
import type {
  CohortAdvanceCareerOption,
  CohortAdvancePeriodOption,
  CohortAdvanceTab,
} from '../types';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/shared/components/ui/tabs';

type CohortAdvanceContainerProps = {
  academicPeriods: CohortAdvancePeriodOption[];
  careers: CohortAdvanceCareerOption[];
  canAdvance: boolean;
  canImport: boolean;
  initialTab: CohortAdvanceTab;
};

export const CohortAdvanceContainer = ({
  academicPeriods,
  careers,
  canAdvance,
  canImport,
  initialTab,
}: CohortAdvanceContainerProps) => {
  const availableTabs: CohortAdvanceTab[] = [
    ...(canAdvance ? (['cohort'] as const) : []),
    ...(canImport ? (['import'] as const) : []),
  ];

  const fallbackTab = availableTabs[0] ?? 'cohort';
  const resolvedInitial = availableTabs.includes(initialTab)
    ? initialTab
    : fallbackTab;

  const [tab, setTab] = useState<CohortAdvanceTab>(resolvedInitial);

  const handleTabChange = (value: string | number | null) => {
    if (value === 'cohort' || value === 'import') {
      setTab(value);
      const url = new URL(window.location.href);
      url.searchParams.set('tab', value);
      window.history.replaceState({}, '', url);
    }
  };

  if (availableTabs.length === 0) {
    return (
      <main className="page-container py-8">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          No tienes permiso para el avance de cohorte.
        </p>
      </main>
    );
  }

  const showTabs = availableTabs.length > 1;

  return (
    <main className="page-container space-y-6 py-8">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
          Avance de cohorte
        </h1>
        <p className="max-w-2xl text-sm text-slate-600 dark:text-slate-400">
          Actualiza el cuatrimestre y el periodo escolar de los alumnos: por
          cohorte (masivo) o por archivo CSV (caso por caso).
        </p>
      </header>

      {showTabs ? (
        <Tabs value={tab} onValueChange={handleTabChange} className="gap-5">
          <TabsList className="w-fit">
            <TabsTrigger value="cohort">Por cohorte</TabsTrigger>
            <TabsTrigger value="import">Por archivo (CSV)</TabsTrigger>
          </TabsList>
          <TabsContent value="cohort">
            <CohortAdvancePanel
              academicPeriods={academicPeriods}
              careers={careers}
            />
          </TabsContent>
          <TabsContent value="import">
            <TermImportPanel />
          </TabsContent>
        </Tabs>
      ) : canAdvance ? (
        <CohortAdvancePanel
          academicPeriods={academicPeriods}
          careers={careers}
        />
      ) : (
        <TermImportPanel />
      )}
    </main>
  );
};
