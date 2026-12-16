import { useState, type ReactElement, type ReactNode } from 'react';
import { Form } from '@inertiajs/react';
import { CircleCheck } from 'lucide-react';
import {
  store,
  update,
} from '@/actions/App/Http/Controllers/CurriculumStageController';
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
import { CurriculumEmptyState } from '../list/CurriculumEmptyState';
import { CurriculumStageFormFields } from './CurriculumStageFormFields';
import type {
  CurriculumCareerSummary,
  CurriculumItem,
  CurriculumStageItem,
  EducationLevelOption,
} from '../../types';

type CurriculumStageFormDialogBaseProps = {
  career: CurriculumCareerSummary;
  curriculum: CurriculumItem;
  educationLevels: EducationLevelOption[];
  trigger: ReactElement;
  triggerContent: ReactNode;
};

type CurriculumStageFormDialogProps = CurriculumStageFormDialogBaseProps &
  ({ mode: 'create' } | { mode: 'edit'; stage: CurriculumStageItem });

export const CurriculumStageFormDialog = (
  props: CurriculumStageFormDialogProps,
) => {
  const { career, curriculum, educationLevels, trigger, triggerContent, mode } =
    props;
  const [open, setOpen] = useState(false);
  const isEdit = mode === 'edit';
  const stage = isEdit ? props.stage : null;

  const usedLevelIds = new Set(
    curriculum.stages
      .filter((item) => !stage || item.id !== stage.id)
      .map((item) => item.education_level_id),
  );
  const availableLevels = educationLevels.filter(
    (level) => !usedLevelIds.has(level.id),
  );

  const formProps =
    isEdit && stage
      ? update.form([career.id, curriculum.id, stage.id])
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
            {isEdit ? 'Editar etapa' : 'Agregar etapa'}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? `Actualiza ${stage?.education_level.name} en ${curriculum.name}.`
              : `Añade un nivel educativo a ${curriculum.name}. Los cuatrimestres continúan después de la etapa anterior.`}
          </DialogDescription>
        </DialogHeader>

        {availableLevels.length === 0 ? (
          <CurriculumEmptyState
            compact
            icon={<CircleCheck aria-hidden="true" />}
            title="Sin niveles disponibles"
            description="Todos los niveles educativos activos ya están en este plan."
          />
        ) : (
          <Form {...formProps} className="space-y-6" onSuccess={handleSuccess}>
            {({ errors, processing }) => (
              <>
                <CurriculumStageFormFields
                  errors={errors}
                  educationLevels={availableLevels}
                  lockDuration={Boolean(curriculum.has_students && isEdit)}
                  defaults={
                    stage
                      ? {
                          education_level_id: String(stage.education_level_id),
                          total_terms: stage.total_terms,
                          degree_title: stage.degree_title ?? '',
                        }
                      : undefined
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
                        : 'Agregar etapa'}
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
