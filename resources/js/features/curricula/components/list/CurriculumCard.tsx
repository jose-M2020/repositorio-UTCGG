import { Pencil, Plus } from 'lucide-react';
import { destroy as destroyCurriculum } from '@/actions/App/Http/Controllers/CurriculumController';
import { destroy as destroyRequirement } from '@/actions/App/Http/Controllers/CurriculumRequirementController';
import { ConfirmDeleteButton } from '@/shared/components/ConfirmDeleteButton';
import { Button } from '@/shared/components/ui';
import { CurriculumFormDialog } from '../form/CurriculumFormDialog';
import { CurriculumStageFormDialog } from '../form/CurriculumStageFormDialog';
import { CurriculumActiveBadge } from './CurriculumActiveBadge';
import { CurriculumStageBlock } from './CurriculumStageBlock';
import { orphanRequirements } from '../../utils/stageRequirements';
import type {
  CurriculumCareerSummary,
  CurriculumItem,
  EducationLevelOption,
  ProjectTypeOption,
} from '../../types';

type CurriculumCardProps = {
  career: CurriculumCareerSummary;
  curriculum: CurriculumItem;
  educationLevels: EducationLevelOption[];
  projectTypes: ProjectTypeOption[];
};

export const CurriculumCard = ({
  career,
  curriculum,
  educationLevels,
  projectTypes,
}: CurriculumCardProps) => {
  const curriculumDeleteDisabled = curriculum.has_students
    ? 'El plan tiene alumnos asignados.'
    : undefined;
  const orphans = orphanRequirements(
    curriculum.stages,
    curriculum.requirements,
  );

  return (
    <article className="rounded-xl border border-border bg-card p-5 shadow-sm">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold text-foreground">
              {curriculum.name}
            </h2>
            <CurriculumActiveBadge isActive={curriculum.is_active} />
          </div>
          <p className="text-sm text-muted-foreground">
            {curriculum.applies_from
              ? `Vigente desde ${curriculum.applies_from}`
              : 'Sin fecha de inicio'}
            {' · '}
            {curriculum.total_terms} cuatrimestre
            {curriculum.total_terms === 1 ? '' : 's'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <CurriculumFormDialog
            mode="edit"
            career={career}
            curriculum={curriculum}
            trigger={
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Editar ${curriculum.name}`}
              />
            }
            triggerContent={<Pencil aria-hidden="true" />}
          />
          <ConfirmDeleteButton
            form={destroyCurriculum.form([career.id, curriculum.id])}
            itemLabel={curriculum.name}
            disabledReason={curriculumDeleteDisabled}
          />
        </div>
      </header>

      <section className="mt-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-medium text-foreground">Etapas</h3>
            <p className="text-xs text-muted-foreground">
              Define niveles y, dentro de cada uno, los requisitos por
              cuatrimestre.
            </p>
          </div>
          <CurriculumStageFormDialog
            mode="create"
            career={career}
            curriculum={curriculum}
            educationLevels={educationLevels}
            trigger={<Button type="button" variant="outline" size="sm" />}
            triggerContent={
              <>
                <Plus className="mr-1.5 size-4" aria-hidden="true" />
                Etapa
              </>
            }
          />
        </div>

        {curriculum.stages.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
            Sin etapas. Agrega un nivel educativo para numerar cuatrimestres y
            luego registrar requisitos dentro de cada etapa.
          </p>
        ) : (
          <ul className="divide-y divide-border rounded-lg border border-border">
            {curriculum.stages.map((stage) => (
              <CurriculumStageBlock
                key={stage.id}
                career={career}
                curriculum={curriculum}
                stage={stage}
                educationLevels={educationLevels}
                projectTypes={projectTypes}
              />
            ))}
          </ul>
        )}

        {orphans.length > 0 ? (
          <div className="space-y-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3">
            <p className="text-sm font-medium text-destructive">
              Requisitos fuera de etapa
            </p>
            <p className="text-xs text-muted-foreground">
              Estos cuatrimestres ya no pertenecen a ninguna etapa del plan.
              Elimínalos o ajusta las etapas.
            </p>
            <ul className="divide-y divide-border rounded-md border border-border bg-background">
              {orphans.map((requirement) => {
                const requirementLabel = `${requirement.project_type.name} (cua. ${requirement.term_number})`;

                return (
                  <li
                    key={requirement.id}
                    className="flex flex-wrap items-start justify-between gap-2 px-3 py-2 text-sm"
                  >
                    <div>
                      <p className="font-medium text-foreground">
                        {requirementLabel}
                      </p>
                      <p className="text-muted-foreground">
                        {requirement.project_type.code}
                        {' · '}
                        {requirement.is_mandatory ? 'Obligatorio' : 'Opcional'}
                      </p>
                    </div>
                    <ConfirmDeleteButton
                      form={destroyRequirement.form([
                        career.id,
                        curriculum.id,
                        requirement.id,
                      ])}
                      itemLabel={requirementLabel}
                    />
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}
      </section>
    </article>
  );
};
