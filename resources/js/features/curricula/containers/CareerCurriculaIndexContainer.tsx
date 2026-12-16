import { useState } from 'react';
import { Link } from '@inertiajs/react';
import { cn } from 'cn';
import { ArrowLeft, BookOpen, Lock, Plus } from 'lucide-react';
import { index as careersIndex } from '@/routes/careers';
import {
  OverflowTabs,
  overflowTabsPageHeader,
} from '@/shared/components/overflow-tabs';
import { Button } from '@/shared/components/ui';
import { CurriculumFormDialog } from '../components/form/CurriculumFormDialog';
import { CurriculumEmptyState } from '../components/list/CurriculumEmptyState';
import { CurriculumWorkspace } from '../components/list/CurriculumWorkspace';
import type { CareerCurriculaIndexProps, CurriculumItem } from '../types';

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

  const selectedCurriculum: CurriculumItem | null =
    curricula.find((item) => String(item.id) === resolvedTab) ??
    preferredCurriculum;

  const pageHeader = (
    <div
      className={cn(
        'page-container space-y-4 pt-8',
        // Tabs sit flush on the header border; without them, keep bottom breathing room.
        showPlanTabs ? undefined : 'pb-8',
      )}
    >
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
            Estructura etapas educativas, secuencia continua de cuatrimestres y
            requisitos académicos por periodo.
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

      {showPlanTabs ? (
        <OverflowTabs
          value={resolvedTab}
          onValueChange={setSelectedCurriculumId}
          aria-label="Planes de estudio de la carrera"
          overflowLabel="Más planes"
          items={curricula.map((curriculum) => ({
            value: String(curriculum.id),
            label: curriculum.name,
            icon: curriculum.is_active ? (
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
            ) : undefined,
            badge: `${curriculum.total_terms} cua.`,
          }))}
        />
      ) : null}
    </div>
  );

  return (
    <main className="flex flex-1 flex-col">
      <header className={overflowTabsPageHeader}>{pageHeader}</header>

      <div className="page-container space-y-6 py-6">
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
        ) : selectedCurriculum ? (
          <CurriculumWorkspace
            career={career}
            curriculum={selectedCurriculum}
            educationLevels={educationLevels}
            projectTypes={projectTypes}
            compactTitle={showPlanTabs}
          />
        ) : null}
      </div>
    </main>
  );
};
