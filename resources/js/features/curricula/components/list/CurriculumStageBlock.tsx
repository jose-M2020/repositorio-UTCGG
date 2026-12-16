import { Pencil, Plus } from 'lucide-react';
import { destroy as destroyRequirement } from '@/actions/App/Http/Controllers/CurriculumRequirementController';
import { destroy as destroyStage } from '@/actions/App/Http/Controllers/CurriculumStageController';
import { ConfirmDeleteButton } from '@/shared/components/ConfirmDeleteButton';
import { Button } from '@/shared/components/ui';
import { CurriculumRequirementFormDialog } from '../form/CurriculumRequirementFormDialog';
import { CurriculumStageFormDialog } from '../form/CurriculumStageFormDialog';
import { requirementsForStage } from '../../utils/stageRequirements';
import type {
  CurriculumCareerSummary,
  CurriculumItem,
  CurriculumStageItem,
  EducationLevelOption,
  ProjectTypeOption,
} from '../../types';

type CurriculumStageBlockProps = {
  career: CurriculumCareerSummary;
  curriculum: CurriculumItem;
  stage: CurriculumStageItem;
  educationLevels: EducationLevelOption[];
  projectTypes: ProjectTypeOption[];
};

export const CurriculumStageBlock = ({
  career,
  curriculum,
  stage,
  educationLevels,
  projectTypes,
}: CurriculumStageBlockProps) => {
  const stageLabel = `${stage.education_level.code} — ${stage.education_level.name}`;
  const termRange = `Cua. ${stage.first_term_number}–${stage.last_term_number}`;
  const stageRequirements = requirementsForStage(
    stage,
    curriculum.requirements,
  );

  const newLastTermAfterDelete =
    curriculum.last_term_number - stage.total_terms;
  const requirementsOutsidePlanAfterDelete = curriculum.requirements.filter(
    (requirement) => requirement.term_number > newLastTermAfterDelete,
  );

  const stageDeleteDisabled = curriculum.has_students
    ? 'El plan tiene alumnos asignados.'
    : stageRequirements.length > 0
      ? `Hay ${stageRequirements.length} requisito(s) en esta etapa. Elimínalos o muévelos antes.`
      : requirementsOutsidePlanAfterDelete.length > 0
        ? `Hay ${requirementsOutsidePlanAfterDelete.length} requisito(s) que quedarían fuera del plan. Elimínalos o muévelos antes.`
        : undefined;

  return (
    <li className="space-y-3 px-3 py-3.5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm font-medium text-foreground">{stageLabel}</p>
          <p className="text-sm text-muted-foreground">
            {termRange} · {stage.total_terms} cuatrimestre
            {stage.total_terms === 1 ? '' : 's'}
            {stage.degree_title ? ` · ${stage.degree_title}` : null}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1">
          <CurriculumStageFormDialog
            mode="edit"
            career={career}
            curriculum={curriculum}
            stage={stage}
            educationLevels={educationLevels}
            trigger={
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Editar etapa ${stageLabel}`}
              />
            }
            triggerContent={<Pencil aria-hidden="true" />}
          />
          <ConfirmDeleteButton
            form={destroyStage.form([career.id, curriculum.id, stage.id])}
            itemLabel={stageLabel}
            disabledReason={stageDeleteDisabled}
          />
        </div>
      </div>

      <div className="space-y-2 rounded-lg border border-border/80 bg-muted/30 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Requisitos
          </h4>
          <CurriculumRequirementFormDialog
            mode="create"
            career={career}
            curriculum={curriculum}
            stage={stage}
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

        {stageRequirements.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Sin requisitos en esta etapa.
          </p>
        ) : (
          <ul className="divide-y divide-border rounded-md border border-border bg-background">
            {stageRequirements.map((requirement) => {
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
                      {requirement.notes ? ` · ${requirement.notes}` : null}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1">
                    <CurriculumRequirementFormDialog
                      mode="edit"
                      career={career}
                      curriculum={curriculum}
                      stage={stage}
                      requirement={requirement}
                      projectTypes={projectTypes}
                      trigger={
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Editar ${requirementLabel}`}
                        />
                      }
                      triggerContent={<Pencil aria-hidden="true" />}
                    />
                    <ConfirmDeleteButton
                      form={destroyRequirement.form([
                        career.id,
                        curriculum.id,
                        requirement.id,
                      ])}
                      itemLabel={requirementLabel}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </li>
  );
};
