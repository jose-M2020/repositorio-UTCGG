import { useState, type ReactElement, type ReactNode } from 'react';
import { Form } from '@inertiajs/react';
import {
  store,
  update,
} from '@/actions/App/Http/Controllers/AcademicPeriodController';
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
import { AcademicPeriodFormFields } from './AcademicPeriodFormFields';
import type { AcademicPeriodItem } from '../../types';

type AcademicPeriodFormDialogBaseProps = {
  trigger: ReactElement;
  triggerContent: ReactNode;
};

type AcademicPeriodFormDialogProps = AcademicPeriodFormDialogBaseProps &
  ({ mode: 'create' } | { mode: 'edit'; academicPeriod: AcademicPeriodItem });

export const AcademicPeriodFormDialog = (
  props: AcademicPeriodFormDialogProps,
) => {
  const { trigger, triggerContent, mode } = props;
  const [open, setOpen] = useState(false);
  const isEdit = mode === 'edit';
  const academicPeriod = isEdit ? props.academicPeriod : null;
  const formProps =
    isEdit && academicPeriod
      ? update.form(academicPeriod.id)
      : store.form();

  const handleSuccess = () => {
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger}>{triggerContent}</DialogTrigger>

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? 'Editar periodo escolar' : 'Nuevo periodo escolar'}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? `Actualiza fechas y nombre de ${academicPeriod?.code}.`
              : 'Registra un periodo del calendario escolar institucional.'}
          </DialogDescription>
        </DialogHeader>

        <Form {...formProps} className="space-y-6" onSuccess={handleSuccess}>
          {({ errors, processing }) => (
            <>
              <AcademicPeriodFormFields
                errors={errors}
                defaults={
                  academicPeriod
                    ? {
                        code: academicPeriod.code,
                        name: academicPeriod.name,
                        starts_at: academicPeriod.starts_at,
                        ends_at: academicPeriod.ends_at,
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
