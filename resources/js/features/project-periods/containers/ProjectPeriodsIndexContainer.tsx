import { usePage } from '@inertiajs/react';
import { AUTH_ABILITIES } from '@/features/auth';
import { Button } from '@/shared/components/ui';
import { ProjectPeriodFormDialog } from '../components/form/ProjectPeriodFormDialog';
import { ProjectPeriodsTable } from '../components/list/ProjectPeriodsTable';
import type {
  AcademicPeriodOption,
  PaginatedProjectPeriods,
  ProjectTypeOption,
} from '../types';

type ProjectPeriodsIndexContainerProps = {
  periods: PaginatedProjectPeriods;
  projectTypes: ProjectTypeOption[];
  academicPeriods: AcademicPeriodOption[];
  defaultAdvisorCapacity: number;
};

export const ProjectPeriodsIndexContainer = ({
  periods,
  projectTypes,
  academicPeriods,
  defaultAdvisorCapacity,
}: ProjectPeriodsIndexContainerProps) => {
  const { auth, flash } = usePage().props;
  const canCreate = auth.abilities[AUTH_ABILITIES.PROJECT_PERIODS_CREATE];

  return (
    <main className="page-container space-y-6 py-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
            Periodos de proyecto
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Temporadas de estadia, integradora y asignacion de asesores.
          </p>
        </div>
        {canCreate ? (
          <ProjectPeriodFormDialog
            mode="create"
            projectTypes={projectTypes}
            academicPeriods={academicPeriods}
            defaultAdvisorCapacity={defaultAdvisorCapacity}
            trigger={<Button type="button" />}
            triggerContent="Nuevo periodo"
          />
        ) : null}
      </header>

      {flash.status ? (
        <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          {flash.status}
        </p>
      ) : null}

      <ProjectPeriodsTable periods={periods} />
    </main>
  );
};
