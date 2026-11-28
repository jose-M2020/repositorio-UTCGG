import { useState, type ReactElement, type ReactNode } from 'react';
import { Form } from '@inertiajs/react';
import { store } from '@/actions/App/Http/Controllers/CurriculumRequirementController';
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
import type {
  CurriculumCareerSummary,
  CurriculumItem,
  ProjectTypeOption,
} from '../../types';

type CurriculumRequirementFormDialogProps = {
  career: CurriculumCareerSummary;
  curriculum: CurriculumItem;
  projectTypes: ProjectTypeOption[];
  trigger: ReactElement;
  triggerContent: ReactNode;
};

export const CurriculumRequirementFormDialog = ({
  career,
  curriculum,
  projectTypes,
  trigger,
  triggerContent,
}: CurriculumRequirementFormDialogProps) => {
  const [open, setOpen] = useState(false);
  const formProps = store.form([career.id, curriculum.id]);
  const canAddRequirement = curriculum.last_term_number >= 1;

  const handleSuccess = () => {
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger}>{triggerContent}</DialogTrigger>

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Agregar requisito</DialogTitle>
          <DialogDescription>
            Define un proyecto requerido en un cuatrimestre de {curriculum.name}.
          </DialogDescription>
        </DialogHeader>

        {!canAddRequirement ? (
          <p className="text-sm text-muted-foreground">
            Agrega al menos una etapa antes de registrar requisitos.
          </p>
        ) : (
          <Form {...formProps} className="space-y-6" onSuccess={handleSuccess}>
            {({ errors, processing }) => (
              <>
                <CurriculumRequirementFormFields
                  errors={errors}
                  projectTypes={projectTypes}
                  lastTermNumber={curriculum.last_term_number}
                />
                <DialogFooter>
                  <DialogClose
                    render={<Button type="button" variant="outline" />}
                  >
                    Cancelar
                  </DialogClose>
                  <Button type="submit" disabled={processing}>
                    {processing ? 'Guardando...' : 'Agregar requisito'}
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