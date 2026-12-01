import { useState, type ReactElement, type ReactNode } from 'react';
import { Form } from '@inertiajs/react';
import {
  store,
  update,
} from '@/actions/App/Http/Controllers/ProjectPeriodController';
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
import { ProjectPeriodFormFields } from './ProjectPeriodFormFields';
import type {
  AcademicPeriodOption,
  ProjectPeriodItem,
  ProjectTypeOption,
} from '../../types';

type ProjectPeriodFormDialogProps = {
  trigger: ReactElement;
  triggerContent: ReactNode;
  projectTypes: ProjectTypeOption[];
  academicPeriods: AcademicPeriodOption[];
  defaultAdvisorCapacity: number;
} & ({ mode: 'create' } | { mode: 'edit'; period: ProjectPeriodItem });

export const ProjectPeriodFormDialog = (
  props: ProjectPeriodFormDialogProps,
) => {
  const {
    trigger,
    triggerContent,
    projectTypes,
    academicPeriods,
    defaultAdvisorCapacity,
    mode,
  } = props;
  const [open, setOpen] = useState(false);
  const isEdit = mode === 'edit';
  const period = isEdit ? props.period : null;
  const formProps = isEdit && period ? update.form(period.id) : store.form();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger}>{triggerContent}</DialogTrigger>

      <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
        <DialogHeader className="shrink-0 space-y-1.5 border-b border-border px-6 pt-6 pb-4 pr-12">
          <DialogTitle>
            {isEdit ? 'Editar periodo' : 'Nuevo periodo'}
          </DialogTitle>
          <DialogDescription>
            Define temporada, fechas y capacidad por defecto de asesores.
          </DialogDescription>
        </DialogHeader>

        <Form
          {...formProps}
          className="flex min-h-0 flex-1 flex-col"
          onSuccess={() => setOpen(false)}
        >
          {({ errors, processing }) => (
            <>
              <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
                <ProjectPeriodFormFields
                  errors={errors}
                  projectTypes={projectTypes}
                  academicPeriods={academicPeriods}
                  defaults={period ?? undefined}
                  isEdit={isEdit}
                  defaultAdvisorCapacity={defaultAdvisorCapacity}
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
                      : 'Crear'}
                </Button>
              </DialogFooter>
            </>
          )}
        </Form>
      </DialogContent>
    </Dialog>
  );
};
