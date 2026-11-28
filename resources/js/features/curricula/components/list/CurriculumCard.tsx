import { Pencil, Plus } from 'lucide-react';
import { destroy as destroyCurriculum } from '@/actions/App/Http/Controllers/CurriculumController';
import { destroy as destroyRequirement } from '@/actions/App/Http/Controllers/CurriculumRequirementController';
import { destroy as destroyStage } from '@/actions/App/Http/Controllers/CurriculumStageController';
import { ConfirmDeleteButton } from '@/shared/components/ConfirmDeleteButton';
import { Button } from '@/shared/components/ui';
import { CurriculumFormDialog } from '../form/CurriculumFormDialog';
import { CurriculumRequirementFormDialog } from '../form/CurriculumRequirementFormDialog';
import { CurriculumStageFormDialog } from '../form/CurriculumStageFormDialog';
import { CurriculumActiveBadge } from './CurriculumActiveBadge';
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
  const stageDeleteDisabled = curriculum.has_students
    ? 'El plan tiene alumnos asignados.'
    : undefined;

  return (
    <article className="rounded-xl border border-border bg-card p-5 shadow-sm">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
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

      <div className="mt-4 space-y-6">
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-medium text-slate-900 dark:text-slate-100">
              Etapas
            </h3>
            <CurriculumStageFormDialog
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
            <p className="text-sm text-muted-foreground">
              Sin etapas. Agrega niveles educativos para numerar cuatrimestres.
            </p>
          ) : (
            <ul className="divide-y divide-border rounded-lg border border-border">
              {curriculum.stages.map((stage) => {
                const stageLabel = `${stage.education_level.code} — ${stage.education_level.name}`;
                const termRange = `Cua. ${stage.first_term_number}–${stage.last_term_number}`;

                return (
                  <li
                    key={stage.id}
                    className="flex flex-wrap items-start justify-between gap-2 px-3 py-2.5 text-sm"
                  >
                    <div>
                      <p className="font-medium">{stageLabel}</p>
                      <p className="text-muted-foreground">
                        {termRange} · {stage.total_terms} cuatrimestre
                        {stage.total_terms === 1 ? '' : 's'}
                        {stage.degree_title
                          ? ` · ${stage.degree_title}`
                          : null}
                      </p>
                    </div>
                    <ConfirmDeleteButton
                      form={destroyStage.form([
                        career.id,
                        curriculum.id,
                        stage.id,
                      ])}
                      itemLabel={stageLabel}
                      disabledReason={stageDeleteDisabled}
                    />
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-medium text-slate-900 dark:text-slate-100">
              Requisitos de proyecto
            </h3>
            <CurriculumRequirementFormDialog
              career={career}
              curriculum={curriculum}
              projectTypes={projectTypes}
              trigger={<Button type="button" variant="outline" size="sm" />}
              triggerContent={
                <>
                  <Plus className="mr-1.5 size-4" aria-hidden="true" />
                  Requisito
                </>
              }
            />
          </div>

          {curriculum.requirements.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Sin requisitos registrados para este plan.
            </p>
          ) : (
            <ul className="divide-y divide-border rounded-lg border border-border">
              {curriculum.requirements.map((requirement) => {
                const requirementLabel = `${requirement.project_type.name} (cua. ${requirement.term_number})`;

                return (
                  <li
                    key={requirement.id}
                    className="flex flex-wrap items-start justify-between gap-2 px-3 py-2.5 text-sm"
                  >
                    <div>
                      <p className="font-medium">{requirementLabel}</p>
                      <p className="text-muted-foreground">
                        {requirement.project_type.code}
                        {' · '}
                        {requirement.is_mandatory ? 'Obligatorio' : 'Opcional'}
                        {requirement.notes ? ` · ${requirement.notes}` : null}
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
          )}
        </section>
      </div>
    </article>
  );
};