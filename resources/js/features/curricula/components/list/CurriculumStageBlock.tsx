import { ClipboardList, Info, Lock, Pencil, Plus } from 'lucide-react';
import { destroy as destroyRequirement } from '@/actions/App/Http/Controllers/CurriculumRequirementController';
import { destroy as destroyStage } from '@/actions/App/Http/Controllers/CurriculumStageController';
import { ConfirmDeleteButton } from '@/shared/components/ConfirmDeleteButton';
import { Badge, Button } from '@/shared/components/ui';
import { CurriculumRequirementFormDialog } from '../form/CurriculumRequirementFormDialog';
import { CurriculumStageFormDialog } from '../form/CurriculumStageFormDialog';
import { CurriculumEmptyState } from './CurriculumEmptyState';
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
  onAddRequirement: (termNumber?: number) => void;
};

export const CurriculumStageBlock = ({
  career,
  curriculum,
  stage,
  educationLevels,
  projectTypes,
  onAddRequirement,
}: CurriculumStageBlockProps) => {
  const stageLabel = `${stage.education_level.code} — ${stage.education_level.name}`;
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

  const showGuardFooter =
    curriculum.has_students || stageRequirements.length > 0;

  const footerNote = curriculum.has_students
    ? 'Duración bloqueada: el plan tiene alumnos asignados.'
    : `Eliminar o acortar esta etapa requiere mover o quitar sus ${stageRequirements.length} requisito(s).`;

  return (
    <article className="flex h-full flex-col justify-between rounded-lg border border-border bg-card">
      <div className="flex flex-col">
        <div className="flex items-start justify-between gap-3 border-b border-border p-4">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-primary">
                Etapa {String(stage.position).padStart(2, '0')}
              </span>
              <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs tabular-nums text-muted-foreground">
                Cua. {stage.first_term_number}–{stage.last_term_number} ·{' '}
                {stage.total_terms} cua.
              </span>
              {curriculum.has_students ? (
                <Lock
                  className="size-3.5 text-muted-foreground"
                  aria-label="Duración bloqueada"
                />
              ) : null}
            </div>
            <h3 className="text-base font-semibold text-foreground">
              {stageLabel}
            </h3>
            {stage.degree_title ? (
              <p className="text-sm text-muted-foreground">
                Título: {stage.degree_title}
              </p>
            ) : null}
          </div>
          <div className="flex shrink-0 items-center gap-0.5">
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

        <div className="flex items-center justify-between gap-2 border-b border-border bg-muted/40 px-4 py-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Requisitos ({stageRequirements.length})
          </span>
          {stageRequirements.length > 0 ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-7 gap-1 px-2 text-xs"
              onClick={() => onAddRequirement(stage.first_term_number)}
            >
              <Plus className="size-3.5" aria-hidden="true" />
              Agregar
            </Button>
          ) : null}
        </div>

        {stageRequirements.length === 0 ? (
          <CurriculumEmptyState
            compact
            icon={<ClipboardList aria-hidden="true" />}
            title="Sin requisitos"
            description="Define qué proyectos debe cursar el alumno en los cuatrimestres de esta etapa."
            action={
              <Button
                type="button"
                size="sm"
                onClick={() => onAddRequirement(stage.first_term_number)}
              >
                <Plus className="size-3.5" aria-hidden="true" />
                Agregar requisito
              </Button>
            }
          />
        ) : (
          <ul className="divide-y divide-border">
            {stageRequirements.map((requirement) => {
              const requirementLabel = `${requirement.project_type.name} (cua. ${requirement.term_number})`;

              return (
                <li
                  key={requirement.id}
                  className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-muted/40"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="shrink-0 rounded-md bg-muted px-2 py-0.5 font-mono text-xs tabular-nums text-muted-foreground">
                      Cua. {requirement.term_number}
                    </span>
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-foreground">
                          {requirement.project_type.name}
                        </span>
                        <Badge
                          variant="outline"
                          className={
                            requirement.is_mandatory
                              ? 'border-primary/30 bg-primary/10 text-primary'
                              : 'border-border bg-muted/60 text-muted-foreground'
                          }
                        >
                          {requirement.is_mandatory
                            ? 'Obligatorio'
                            : 'Opcional'}
                        </Badge>
                      </div>
                      <p className="truncate font-mono text-xs text-muted-foreground">
                        {requirement.project_type.code}
                        {requirement.notes ? ` · ${requirement.notes}` : null}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-0.5">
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

      {showGuardFooter ? (
        <div className="flex items-center gap-1.5 border-t border-border bg-muted/30 px-4 py-2 text-muted-foreground">
          <Info className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="text-xs">{footerNote}</span>
        </div>
      ) : null}
    </article>
  );
};
