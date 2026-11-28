import { Link, usePage } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { index as careersIndex } from '@/routes/careers';
import { Button } from '@/shared/components/ui';
import { CurriculumCard } from '../components/list/CurriculumCard';
import { CurriculumFormDialog } from '../components/form/CurriculumFormDialog';
import type { CareerCurriculaIndexProps } from '../types';

export const CareerCurriculaIndexContainer = ({
  career,
  curricula,
  educationLevels,
  projectTypes,
}: CareerCurriculaIndexProps) => {
  const { flash } = usePage().props;
  const careerTitle = `${career.code} — ${career.name}`;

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

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
              Planes de estudio
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {careerTitle} · Etapas, cuatrimestres y requisitos academicos.
            </p>
          </div>
          <CurriculumFormDialog
            mode="create"
            career={career}
            trigger={<Button type="button" />}
            triggerContent="Nuevo plan"
          />
        </div>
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

      {curricula.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
          Esta carrera aun no tiene planes de estudio. Crea el primero para
          definir etapas y requisitos.
        </p>
      ) : (
        <div className="grid gap-5">
          {curricula.map((curriculum) => (
            <CurriculumCard
              key={curriculum.id}
              career={career}
              curriculum={curriculum}
              educationLevels={educationLevels}
              projectTypes={projectTypes}
            />
          ))}
        </div>
      )}
    </main>
  );
};