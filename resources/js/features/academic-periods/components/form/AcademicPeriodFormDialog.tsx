import { useState, type ReactElement, type ReactNode } from 'react';
import { Form } from '@inertiajs/react';
import { toast } from 'sonner';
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

const toastFormError = (errors: Record<string, string>) => {
  const message =
    errors.code ??
    errors.starts_at ??
    errors.ends_at ??
    errors.name ??
    Object.values(errors).find(
      (value) => typeof value === 'string' && value !== '',
    );

  if (typeof message === 'string' && message !== '') {
    toast.error(message);
  }
};

type AcademicPeriodFormDialogBaseProps = {
  trigger: ReactElement;
  triggerContent: ReactNode;
  existingCodes?: readonly string[];
};

type AcademicPeriodFormDialogProps = AcademicPeriodFormDialogBaseProps &
  ({ mode: 'create' } | { mode: 'edit'; academicPeriod: AcademicPeriodItem });

export const AcademicPeriodFormDialog = (
  props: AcademicPeriodFormDialogProps,
) => {
  const { trigger, triggerContent, mode, existingCodes = [] } = props;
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

      <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
        <DialogHeader className="shrink-0 space-y-1.5 border-b border-border px-6 pt-6 pb-4 pr-12">
          <DialogTitle>
            {isEdit ? 'Editar periodo escolar' : 'Nuevo periodo escolar'}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? `Ajusta el nombre y las fechas de ${academicPeriod?.code} dentro de su cuatrimestre.`
              : 'Navega al cuatrimestre disponible y elige el rango de fechas dentro de ese bloque.'}
          </DialogDescription>
        </DialogHeader>

        <Form
          {...formProps}
          className="flex min-h-0 flex-1 flex-col"
          onSuccess={handleSuccess}
          onError={toastFormError}
        >
          {({ errors, processing }) => (
            <>
              <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-6 py-5">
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
                  existingCodes={isEdit ? [] : existingCodes}
                />
              </div>

              <DialogFooter className="m-0 shrink-0 rounded-none border-t border-border px-6 py-4">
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
