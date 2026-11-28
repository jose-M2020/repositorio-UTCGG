import { useState, type ReactElement, type ReactNode } from 'react';
import { Form } from '@inertiajs/react';
import { store } from '@/actions/App/Http/Controllers/CurriculumStageController';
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
import { CurriculumStageFormFields } from './CurriculumStageFormFields';
import type {
  CurriculumCareerSummary,
  CurriculumItem,
  EducationLevelOption,
} from '../../types';

type CurriculumStageFormDialogProps = {
  career: CurriculumCareerSummary;
  curriculum: CurriculumItem;
  educationLevels: EducationLevelOption[];
  trigger: ReactElement;
  triggerContent: ReactNode;
};

export const CurriculumStageFormDialog = ({
  career,
  curriculum,
  educationLevels,
  trigger,
  triggerContent,
}: CurriculumStageFormDialogProps) => {
  const [open, setOpen] = useState(false);
  const usedLevelIds = new Set(
    curriculum.stages.map((stage) => stage.education_level_id),
  );
  const availableLevels = educationLevels.filter(
    (level) => !usedLevelIds.has(level.id),
  );
  const formProps = store.form([career.id, curriculum.id]);

  const handleSuccess = () => {
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger}>{triggerContent}</DialogTrigger>

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Agregar etapa</DialogTitle>
          <DialogDescription>
            Añade un nivel educativo a {curriculum.name}. Los cuatrimestres
            continuan despues de la etapa anterior.
          </DialogDescription>
        </DialogHeader>

        {availableLevels.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Todos los niveles educativos activos ya estan en este plan.
          </p>
        ) : (
          <Form {...formProps} className="space-y-6" onSuccess={handleSuccess}>
            {({ errors, processing }) => (
              <>
                <CurriculumStageFormFields
                  errors={errors}
                  educationLevels={availableLevels}
                />
                <DialogFooter>
                  <DialogClose
                    render={<Button type="button" variant="outline" />}
                  >
                    Cancelar
                  </DialogClose>
                  <Button type="submit" disabled={processing}>
                    {processing ? 'Guardando...' : 'Agregar etapa'}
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