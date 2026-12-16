import { useState } from 'react';
import { Link } from '@inertiajs/react';
import { ArrowLeft, BookOpen, Lock, Plus } from 'lucide-react';
import { index as careersIndex } from '@/routes/careers';
import {
  Button,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/shared/components/ui';
import { CurriculumFormDialog } from '../components/form/CurriculumFormDialog';
import { CurriculumEmptyState } from '../components/list/CurriculumEmptyState';
import { CurriculumWorkspace } from '../components/list/CurriculumWorkspace';
import type { CareerCurriculaIndexProps } from '../types';

export const CareerCurriculaIndexContainer = ({
  career,
  curricula,
  educationLevels,
  projectTypes,
}: CareerCurriculaIndexProps) => {
  const preferredCurriculum =
    curricula.find((item) => item.is_active) ?? curricula[0] ?? null;
  const [selectedCurriculumId, setSelectedCurriculumId] = useState(
    preferredCurriculum ? String(preferredCurriculum.id) : '',
  );

  const showPlanTabs = curricula.length > 1;
  const resolvedTab =
    curricula.some((item) => String(item.id) === selectedCurriculumId)
      ? selectedCurriculumId
      : preferredCurriculum
        ? String(preferredCurriculum.id)
        : '';

  const singleCurriculum = curricula.length === 1 ? curricula[0] : null;

  return (
    <main className="page-container space-y-6 py-8">
      <header className="space-y-4">
        <Link
          href={careersIndex.url()}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Volver a carreras
        </Link>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-xs text-muted-foreground">
                {career.code}
              </span>
              <span className="text-sm text-muted-foreground">{career.name}</span>
            </div>
            <h1 className="text-2xl font-semibold text-balance text-foreground md:text-3xl">
              Planes de estudio
            </h1>
            <p className="max-w-prose text-pretty text-sm text-muted-foreground">
              Estructura etapas educativas, secuencia continua de cuatrimestres
              y requisitos académicos por periodo.
            </p>
          </div>

          {curricula.length > 0 ? (
            <CurriculumFormDialog
              mode="create"
              career={career}
              trigger={<Button type="button" className="shrink-0" />}
              triggerContent={
                <>
                  <Plus className="size-4" aria-hidden="true" />
                  Nuevo plan
                </>
              }
            />
          ) : null}
        </div>
      </header>

      {curricula.length === 0 ? (
        <CurriculumEmptyState
          icon={<BookOpen aria-hidden="true" />}
          title="Sin planes de estudio"
          description="Esta carrera aún no tiene un plan. Crea el primero para definir etapas, cuatrimestres y requisitos académicos."
          action={
            <CurriculumFormDialog
              mode="create"
              career={career}
              trigger={<Button type="button" />}
              triggerContent={
                <>
                  <Plus className="size-4" aria-hidden="true" />
                  Nuevo plan
                </>
              }
            />
          }
        />
      ) : singleCurriculum ? (
        <CurriculumWorkspace
          career={career}
          curriculum={singleCurriculum}
          educationLevels={educationLevels}
          projectTypes={projectTypes}
        />
      ) : showPlanTabs ? (
        <Tabs
          value={resolvedTab}
          onValueChange={setSelectedCurriculumId}
          className="gap-6"
        >
          <TabsList
            variant="line"
            aria-label="Planes de estudio de la carrera"
            className="h-auto w-fit max-w-full justify-start gap-4 overflow-x-auto rounded-none border-b border-border bg-transparent p-0"
          >
            {curricula.map((curriculum) => (
              <TabsTrigger
                key={curriculum.id}
                value={String(curriculum.id)}
                className="flex-none gap-2 rounded-none border-b-2 border-transparent px-1 pb-3 data-active:border-primary data-active:bg-transparent"
              >
                {curriculum.is_active ? (
                  <span
                    className="size-2 shrink-0 rounded-full bg-primary"
                    aria-hidden="true"
                    title="Plan activo"
                  />
                ) : curriculum.has_students ? (
                  <Lock
                    className="size-3.5 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                ) : null}
                <span>{curriculum.name}</span>
                <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-muted-foreground">
                  {curriculum.total_terms} cua.
                </span>
              </TabsTrigger>
            ))}
          </TabsList>

          {curricula.map((curriculum) => (
            <TabsContent
              key={curriculum.id}
              value={String(curriculum.id)}
              className="mt-0"
            >
              <CurriculumWorkspace
                career={career}
                curriculum={curriculum}
                educationLevels={educationLevels}
                projectTypes={projectTypes}
                compactTitle
              />
            </TabsContent>
          ))}
        </Tabs>
      ) : null}
    </main>
  );
};
