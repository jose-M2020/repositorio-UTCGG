import { usePage } from '@inertiajs/react';
import { AUTH_ABILITIES } from '@/features/auth';
import { Button } from '@/shared/components/ui';
import { AcademicPeriodFormDialog } from '../components/form/AcademicPeriodFormDialog';
import { GenerateAcademicPeriodsDialog } from '../components/form/GenerateAcademicPeriodsDialog';
import { AcademicPeriodsTable } from '../components/list/AcademicPeriodsTable';
import type { PaginatedAcademicPeriods } from '../types';

type AcademicPeriodsIndexContainerProps = {
  academicPeriods: PaginatedAcademicPeriods;
  existingCodes: string[];
};

export const AcademicPeriodsIndexContainer = ({
  academicPeriods,
  existingCodes,
}: AcademicPeriodsIndexContainerProps) => {
  const { auth, flash } = usePage().props;
  const canManage = auth.abilities[AUTH_ABILITIES.ACADEMIC_PERIODS_MANAGE];

  return (
    <main className="page-container space-y-6 py-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
            Periodos escolares
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Calendario institucional (Ene–Abr, May–Ago, Sep–Dic) con fechas
            reales.
          </p>
        </div>
        {canManage ? (
          <div className="flex flex-wrap gap-2">
            <GenerateAcademicPeriodsDialog
              trigger={<Button type="button" variant="outline" />}
              triggerContent="Generar periodos"
            />
            <AcademicPeriodFormDialog
              mode="create"
              existingCodes={existingCodes}
              trigger={<Button type="button" />}
              triggerContent="Nuevo periodo"
            />
          </div>
        ) : null}
      </header>

      {flash.status ? (
        <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
          {flash.status}
        </p>
      ) : null}

      {flash.error ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
          {flash.error}
        </p>
      ) : null}

      <AcademicPeriodsTable academicPeriods={academicPeriods} />
    </main>
  );
};
