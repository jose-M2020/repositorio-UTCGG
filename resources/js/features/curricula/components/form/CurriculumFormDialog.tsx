import { useState, type ReactElement, type ReactNode } from 'react';
import { Form } from '@inertiajs/react';
import {
  store,
  update,
} from '@/actions/App/Http/Controllers/CurriculumController';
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
import { CurriculumFormFields } from './CurriculumFormFields';
import type { CurriculumCareerSummary, CurriculumItem } from '../../types';

type CurriculumFormDialogBaseProps = {
  career: CurriculumCareerSummary;
  trigger: ReactElement;
  triggerContent: ReactNode;
};

type CurriculumFormDialogProps = CurriculumFormDialogBaseProps &
  ({ mode: 'create' } | { mode: 'edit'; curriculum: CurriculumItem });

export const CurriculumFormDialog = (props: CurriculumFormDialogProps) => {
  const { career, trigger, triggerContent, mode } = props;
  const [open, setOpen] = useState(false);
  const isEdit = mode === 'edit';
  const curriculum = isEdit ? props.curriculum : null;
  const formProps =
    isEdit && curriculum
      ? update.form([career.id, curriculum.id])
      : store.form(career.id);

  const handleSuccess = () => {
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger}>{triggerContent}</DialogTrigger>

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? 'Editar plan de estudios' : 'Nuevo plan de estudios'}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? `Actualiza ${curriculum?.name} para ${career.code} — ${career.name}.`
              : `Registra un plan para ${career.code} — ${career.name}.`}
          </DialogDescription>
        </DialogHeader>

        <Form {...formProps} className="space-y-6" onSuccess={handleSuccess}>
          {({ errors, processing }) => (
            <>
              <CurriculumFormFields
                errors={errors}
                defaults={
                  curriculum
                    ? {
                        name: curriculum.name,
                        applies_from: curriculum.applies_from ?? '',
                        is_active: curriculum.is_active,
                      }
                    : undefined
                }
                isEdit={isEdit}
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
                      : 'Guardar'}
                </Button>
              </DialogFooter>
            </>
          )}
        </Form>
      </DialogContent>
    </Dialog>
  );
};