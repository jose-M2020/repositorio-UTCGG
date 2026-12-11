import { Link } from '@inertiajs/react';
import { useState } from 'react';
import { ArrowLeft, FileUp, Users } from 'lucide-react';
import { index as cohortAdvanceIndex } from '@/routes/academic/cohort-advance';
import { CohortAdvancePanel } from '../components/CohortAdvancePanel';
import { TermImportPanel } from '../components/TermImportPanel';
import type {
  CohortAdvanceCareerOption,
  CohortAdvanceEntryGenerationOption,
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
  entryGenerations: CohortAdvanceEntryGenerationOption[];
  minAnchorSequence: number | null;
  canAdvance: boolean;
  canImport: boolean;
  initialTab: CohortAdvanceTab;
  initialCareerIds?: number[];
  initialEntryPeriodIds?: number[];
};

export const CohortAdvanceContainer = ({
  academicPeriods,
  careers,
  entryGenerations,
  minAnchorSequence,
  canAdvance,
  canImport,
  initialTab,
  initialCareerIds = [],
  initialEntryPeriodIds = [],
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
        <p className="text-sm text-muted-foreground">
          No tienes permiso para el avance de cohorte.
        </p>
      </main>
    );
  }

  const showTabs = availableTabs.length > 1;

  const pageHeader = (
    <header className="flex flex-col gap-4 border-b border-border pb-6 md:flex-row md:items-end md:justify-between">
      <div className="space-y-1.5">
        <Link
          href={cohortAdvanceIndex.url()}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Volver al estado de cohortes
        </Link>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground text-balance">
          Ejecutar avance de cohorte
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground text-pretty">
          Actualiza el cuatrimestre y el periodo escolar de los alumnos de forma
          masiva por cohorte o mediante carga individual en CSV.
        </p>
      </div>

      {showTabs ? (
        <TabsList className="h-auto w-fit shrink-0 gap-1 p-1">
          <TabsTrigger value="cohort" className="gap-2 px-3 py-2">
            <Users className="size-4" aria-hidden="true" />
            Por cohorte
          </TabsTrigger>
          <TabsTrigger value="import" className="gap-2 px-3 py-2">
            <FileUp className="size-4" aria-hidden="true" />
            Por archivo (CSV)
          </TabsTrigger>
        </TabsList>
      ) : null}
    </header>
  );

  return (
    <main className="page-container space-y-6 py-8 lg:px-8">
      {showTabs ? (
        <Tabs value={tab} onValueChange={handleTabChange} className="gap-6">
          {pageHeader}
          <TabsContent value="cohort" className="outline-none">
            <CohortAdvancePanel
              academicPeriods={academicPeriods}
              careers={careers}
              entryGenerations={entryGenerations}
              minAnchorSequence={minAnchorSequence}
              initialCareerIds={initialCareerIds}
              initialEntryPeriodIds={initialEntryPeriodIds}
            />
          </TabsContent>
          <TabsContent value="import" className="outline-none">
            <TermImportPanel />
          </TabsContent>
        </Tabs>
      ) : (
        <>
          {pageHeader}
          {canAdvance ? (
            <CohortAdvancePanel
              academicPeriods={academicPeriods}
              careers={careers}
              entryGenerations={entryGenerations}
              minAnchorSequence={minAnchorSequence}
              initialCareerIds={initialCareerIds}
              initialEntryPeriodIds={initialEntryPeriodIds}
            />
          ) : (
            <TermImportPanel />
          )}
        </>
      )}
    </main>
  );
};
