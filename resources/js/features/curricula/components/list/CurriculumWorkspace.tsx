import { useState } from 'react';
import { Layers, Lock, Plus } from 'lucide-react';
import { destroy as destroyCurriculum } from '@/actions/App/Http/Controllers/CurriculumController';
import { destroy as destroyRequirement } from '@/actions/App/Http/Controllers/CurriculumRequirementController';
import { ConfirmDeleteButton } from '@/shared/components/ConfirmDeleteButton';
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
} from '@/shared/components/ui';
import { CurriculumFormDialog } from '../form/CurriculumFormDialog';
import { CurriculumRequirementFormDialog } from '../form/CurriculumRequirementFormDialog';
import { CurriculumStageFormDialog } from '../form/CurriculumStageFormDialog';
import { CurriculumActiveBadge } from './CurriculumActiveBadge';
import { CurriculumEmptyState } from './CurriculumEmptyState';
import { CurriculumStageBlock } from './CurriculumStageBlock';
import { CurriculumTermStrip } from './CurriculumTermStrip';
import { orphanRequirements } from '../../utils/stageRequirements';
import type {
  CurriculumCareerSummary,
  CurriculumItem,
  CurriculumRequirementItem,
  CurriculumStageItem,
  EducationLevelOption,
  ProjectTypeOption,
} from '../../types';

type CurriculumWorkspaceProps = {
  career: CurriculumCareerSummary;
  curriculum: CurriculumItem;
  educationLevels: EducationLevelOption[];
  projectTypes: ProjectTypeOption[];
  /** When true, omit the plan title (already shown in tabs). */
  compactTitle?: boolean;
};

type RequirementDraft =
  | {
      mode: 'create';
      stage: CurriculumStageItem;
      termNumber: number;
    }
  | {
      mode: 'edit';
      stage: CurriculumStageItem;
      requirement: CurriculumRequirementItem;
    };

const formatAppliesFrom = (value: string | null): string => {
  if (!value) {
    return 'Sin fecha de inicio';
  }

  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    return `Vigente desde ${value}`;
  }

  return `Vigente desde ${date.toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })}`;
};

export const CurriculumWorkspace = ({
  career,
  curriculum,
  educationLevels,
  projectTypes,
  compactTitle = false,
}: CurriculumWorkspaceProps) => {
  const [requirementDraft, setRequirementDraft] =
    useState<RequirementDraft | null>(null);

  const curriculumDeleteDisabled = curriculum.has_students
    ? 'El plan tiene alumnos asignados.'
    : undefined;
  const orphans = orphanRequirements(
    curriculum.stages,
    curriculum.requirements,
  );

  const handleTermClick = (
    stage: CurriculumStageItem,
    termNumber: number,
  ) => {
    const atTerm = curriculum.requirements.filter(
      (requirement) => requirement.term_number === termNumber,
    );

    if (atTerm.length > 0) {
      setRequirementDraft({
        mode: 'edit',
        stage,
        requirement: atTerm[0],
      });
      return;
    }

    setRequirementDraft({
      mode: 'create',
      stage,
      termNumber,
    });
  };

  const handleAddRequirement = (
    stage: CurriculumStageItem,
    termNumber?: number,
  ) => {
    setRequirementDraft({
      mode: 'create',
      stage,
      termNumber: termNumber ?? stage.first_term_number,
    });
  };

  const stageGridClassName =
    curriculum.stages.length === 1
      ? 'grid grid-cols-1 gap-6 lg:max-w-2xl'
      : 'grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2';

  return (
    <div className="flex flex-col gap-6">
      {curriculum.has_students ? (
        <Alert className="border-amber-500/25 bg-amber-500/10 text-foreground">
          <Lock className="text-amber-700 dark:text-amber-300" aria-hidden="true" />
          <AlertTitle>Plan con alumnos asignados</AlertTitle>
          <AlertDescription className="text-muted-foreground">
            Puedes editar nombre, vigencia o estado, pero no eliminar etapas ni
            cambiar su duración. Crea una nueva versión del plan si necesitas
            ajustar cuatrimestres.
          </AlertDescription>
        </Alert>
      ) : null}

      <section className="flex flex-col justify-between gap-4 rounded-lg border border-border bg-card p-4 md:flex-row md:items-center">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            {compactTitle ? (
              <span className="text-sm font-medium text-muted-foreground">
                Resumen del plan
              </span>
            ) : (
              <h2 className="text-xl font-semibold text-foreground">
                {curriculum.name}
              </h2>
            )}
            <CurriculumActiveBadge isActive={curriculum.is_active} />
          </div>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm tabular-nums text-muted-foreground">
            <span>{formatAppliesFrom(curriculum.applies_from)}</span>
            <span aria-hidden="true">·</span>
            <span>
              {curriculum.total_terms} cuatrimestre
              {curriculum.total_terms === 1 ? '' : 's'} totales
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {curriculum.stages.length} etapa
              {curriculum.stages.length === 1 ? '' : 's'}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {curriculum.requirements.length} requisito
              {curriculum.requirements.length === 1 ? '' : 's'}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {curriculum.stages.length > 0 ? (
            <CurriculumStageFormDialog
              mode="create"
              career={career}
              curriculum={curriculum}
              educationLevels={educationLevels}
              trigger={<Button type="button" size="sm" />}
              triggerContent={
                <>
                  <Plus className="size-4" aria-hidden="true" />
                  Agregar etapa
                </>
              }
            />
          ) : null}
          <CurriculumFormDialog
            mode="edit"
            career={career}
            curriculum={curriculum}
            trigger={<Button type="button" variant="outline" size="sm" />}
            triggerContent="Editar plan"
          />
          <ConfirmDeleteButton
            form={destroyCurriculum.form([career.id, curriculum.id])}
            itemLabel={curriculum.name}
            disabledReason={curriculumDeleteDisabled}
          />
        </div>
      </section>

      <CurriculumTermStrip
        curriculum={curriculum}
        onTermClick={handleTermClick}
      />

      {curriculum.stages.length === 0 ? (
        <CurriculumEmptyState
          icon={<Layers aria-hidden="true" />}
          title="Sin etapas"
          description="Agrega un nivel educativo para numerar cuatrimestres y luego registrar requisitos dentro de cada etapa."
          action={
            <CurriculumStageFormDialog
              mode="create"
              career={career}
              curriculum={curriculum}
              educationLevels={educationLevels}
              trigger={<Button type="button" />}
              triggerContent={
                <>
                  <Plus className="size-4" aria-hidden="true" />
                  Agregar etapa
                </>
              }
            />
          }
        />
      ) : (
        <section className={stageGridClassName}>
          {curriculum.stages.map((stage) => (
            <CurriculumStageBlock
              key={stage.id}
              career={career}
              curriculum={curriculum}
              stage={stage}
              educationLevels={educationLevels}
              projectTypes={projectTypes}
              onAddRequirement={(termNumber) =>
                handleAddRequirement(stage, termNumber)
              }
            />
          ))}
        </section>
      )}

      {orphans.length > 0 ? (
        <Alert variant="destructive">
          <AlertTitle>Requisitos fuera de etapa</AlertTitle>
          <AlertDescription>
            Estos cuatrimestres ya no pertenecen a ninguna etapa del plan.
            Elimínalos o ajusta las etapas.
          </AlertDescription>
          <ul className="mt-3 divide-y divide-border rounded-md border border-border bg-card">
            {orphans.map((requirement) => {
              const requirementLabel = `${requirement.project_type.name} (cua. ${requirement.term_number})`;

              return (
                <li
                  key={requirement.id}
                  className="flex flex-wrap items-start justify-between gap-2 px-3 py-2 text-sm text-foreground"
                >
                  <div>
                    <p className="font-medium">{requirementLabel}</p>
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
        </Alert>
      ) : null}

      {requirementDraft?.mode === 'create' ? (
        <CurriculumRequirementFormDialog
          mode="create"
          career={career}
          curriculum={curriculum}
          stage={requirementDraft.stage}
          projectTypes={projectTypes}
          preferredTermNumber={requirementDraft.termNumber}
          open
          onOpenChange={(nextOpen) => {
            if (!nextOpen) {
              setRequirementDraft(null);
            }
          }}
        />
      ) : null}

      {requirementDraft?.mode === 'edit' ? (
        <CurriculumRequirementFormDialog
          mode="edit"
          career={career}
          curriculum={curriculum}
          stage={requirementDraft.stage}
          requirement={requirementDraft.requirement}
          projectTypes={projectTypes}
          open
          onOpenChange={(nextOpen) => {
            if (!nextOpen) {
              setRequirementDraft(null);
            }
          }}
        />
      ) : null}
    </div>
  );
};
