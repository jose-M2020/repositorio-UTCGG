import { useState, type ReactElement, type ReactNode } from 'react';
import { Form } from '@inertiajs/react';
import {
  store,
  update,
} from '@/actions/App/Http/Controllers/CurriculumRequirementController';
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/shared/components/ui';
import { CurriculumRequirementFormFields } from './CurriculumRequirementFormFields';
import { termOptionsForStage } from '../../utils/stageRequirements';
import type {
  CurriculumCareerSummary,
  CurriculumItem,
  CurriculumRequirementItem,
  CurriculumStageItem,
  ProjectTypeOption,
} from '../../types';

type CurriculumRequirementFormDialogBaseProps = {
  career: CurriculumCareerSummary;
  curriculum: CurriculumItem;
  stage: CurriculumStageItem;
  projectTypes: ProjectTypeOption[];
  trigger: ReactElement;
  triggerContent: ReactNode;
};

type CurriculumRequirementFormDialogProps = CurriculumRequirementFormDialogBaseProps &
  (
    | { mode: 'create' }
    | { mode: 'edit'; requirement: CurriculumRequirementItem }
  );

export const CurriculumRequirementFormDialog = (
  props: CurriculumRequirementFormDialogProps,
) => {
  const {
    career,
    curriculum,
    stage,
    projectTypes,
    trigger,
    triggerContent,
    mode,
  } = props;
  const [open, setOpen] = useState(false);
  const isEdit = mode === 'edit';
  const requirement = isEdit ? props.requirement : null;

  const stageLabel = stage.education_level.code;
  const termOptions = termOptionsForStage(stage, stageLabel);
  const canAddRequirement = termOptions.length > 0;

  const formProps =
    isEdit && requirement
      ? update.form([career.id, curriculum.id, requirement.id])
      : store.form([career.id, curriculum.id]);

  const handleSuccess = () => {
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger}>{triggerContent}</DialogTrigger>

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? 'Editar requisito' : 'Agregar requisito'}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? `Actualiza el requisito en ${stage.education_level.name} (${curriculum.name}).`
              : `Define un proyecto requerido en ${stage.education_level.name} de ${curriculum.name}.`}
          </DialogDescription>
        </DialogHeader>

        {!canAddRequirement ? (
          <p className="text-sm text-muted-foreground">
            Esta etapa no tiene cuatrimestres disponibles.
          </p>
        ) : (
          <Form {...formProps} className="space-y-6" onSuccess={handleSuccess}>
            {({ errors, processing }) => (
              <>
                <CurriculumRequirementFormFields
                  errors={errors}
                  projectTypes={projectTypes}
                  termOptions={termOptions}
                  defaults={
                    requirement
                      ? {
                          project_type_id: String(requirement.project_type_id),
                          term_number: requirement.term_number,
                          is_mandatory: requirement.is_mandatory,
                          notes: requirement.notes ?? '',
                        }
                      : {
                          project_type_id: '',
                          term_number: stage.first_term_number,
                          is_mandatory: true,
                          notes: '',
                        }
                  }
                />
                <DialogFooter>
                  <DialogClose
                    render={<Button type="button" variant="outline" />}
                  >
                    Cancelar
                  </DialogClose>
                  <Button type="submit" disabled={processing}>
                    {processing
                      ? 'Guardando...'
                      : isEdit
                        ? 'Actualizar'
                        : 'Agregar requisito'}
                  </Button>
                </DialogFooter>
              </>
            )}
          </Form>
        )}
      </DialogContent>
    </Dialog>
  );
};
