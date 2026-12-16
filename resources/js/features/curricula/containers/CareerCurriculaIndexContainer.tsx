import { Link } from '@inertiajs/react';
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
            <h1 className="text-2xl font-semibold text-foreground">
              Planes de estudio
            </h1>
            <p className="text-sm text-muted-foreground">
              {careerTitle} · Etapas, cuatrimestres y requisitos académicos.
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

      {curricula.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
          Esta carrera aún no tiene planes de estudio. Crea el primero para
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
