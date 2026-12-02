import { useState, type ReactElement, type ReactNode } from 'react';
import { Form } from '@inertiajs/react';
import { store as enroll } from '@/actions/App/Http/Controllers/ProjectPeriodParticipantController';
import { InputField, SelectField, TextareaField } from '@/shared/components/form';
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
import type { CareerOption } from '../../types';

type EnrollParticipantDialogProps = {
  periodId: number;
  careers: CareerOption[];
  trigger: ReactElement;
  triggerContent: ReactNode;
};

export const EnrollParticipantDialog = ({
  periodId,
  careers,
  trigger,
  triggerContent,
}: EnrollParticipantDialogProps) => {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger}>{triggerContent}</DialogTrigger>

      <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-lg">
        <DialogHeader className="shrink-0 space-y-1.5 border-b border-border px-6 pt-6 pb-4 pr-12">
          <DialogTitle>Inscribir alumno</DialogTitle>
          <DialogDescription>
            Alta individual por ID de usuario en este periodo.
          </DialogDescription>
        </DialogHeader>

        <Form
          {...enroll.form(periodId)}
          className="flex min-h-0 flex-1 flex-col"
          onSuccess={() => setOpen(false)}
        >
          {({ errors, processing }) => (
            <>
              <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-6 py-5">
                <SelectField
                  id="career_filter"
                  name="career_id_filter"
                  label="Carrera (filtro visual)"
                  options={careers.map((career) => ({
                    value: String(career.id),
                    label: `${career.code} — ${career.name}`,
                  }))}
                  placeholder="Opcional"
                />
                <InputField
                  id="user_ids"
                  name="user_ids[]"
                  label="ID de alumno"
                  required
                  error={errors.user_ids}
                  hint="Inscripción individual por ID."
                />
                <TextareaField
                  id="override_reason"
                  name="override_reason"
                  label="Motivo de excepción (opcional)"
                  error={errors.override_reason ?? errors.participants}
                  hint="Obligatorio si el alumno se inscribe fuera del cuatrimestre del plan o sin requisito."
                  rows={3}
                />
              </div>

              <DialogFooter className="m-0 shrink-0 rounded-none border-t border-border px-6 py-4">
                <DialogClose
                  render={<Button type="button" variant="outline" />}
                >
                  Cancelar
                </DialogClose>
                <Button type="submit" disabled={processing}>
                  {processing ? 'Inscribiendo...' : 'Inscribir'}
                </Button>
              </DialogFooter>
            </>
          )}
        </Form>
      </DialogContent>
    </Dialog>
  );
};
