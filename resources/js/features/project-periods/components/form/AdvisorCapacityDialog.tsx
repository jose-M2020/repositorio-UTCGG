import { useState, type ReactElement, type ReactNode } from 'react';
import { Form } from '@inertiajs/react';
import { upsert as upsertCapacity } from '@/actions/App/Http/Controllers/AdvisorCapacityController';
import { InputField, SelectField } from '@/shared/components/form';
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
import type { EligibleAdvisor } from '../../types';

type AdvisorCapacityDialogProps = {
  periodId: number;
  eligibleAdvisors: EligibleAdvisor[];
  trigger: ReactElement;
  triggerContent: ReactNode;
};

export const AdvisorCapacityDialog = ({
  periodId,
  eligibleAdvisors,
  trigger,
  triggerContent,
}: AdvisorCapacityDialogProps) => {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger}>{triggerContent}</DialogTrigger>

      <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-lg">
        <DialogHeader className="shrink-0 space-y-1.5 border-b border-border px-6 pt-6 pb-4 pr-12">
          <DialogTitle>Ajustar capacidad</DialogTitle>
          <DialogDescription>
            Define tope y disponibilidad para un asesor de este periodo.
          </DialogDescription>
        </DialogHeader>

        <Form
          {...upsertCapacity.form(periodId)}
          className="flex min-h-0 flex-1 flex-col"
          onSuccess={() => setOpen(false)}
        >
          {({ errors, processing }) => (
            <>
              <div className="grid min-h-0 flex-1 gap-4 overflow-y-auto px-6 py-5 sm:grid-cols-2">
                <SelectField
                  id="user_id"
                  name="user_id"
                  label="Asesor"
                  required
                  error={errors.user_id}
                  options={eligibleAdvisors.map((advisor) => ({
                    value: String(advisor.user_id),
                    label: advisor.name,
                  }))}
                  placeholder="Selecciona"
                  fieldClassName="sm:col-span-2"
                />
                <InputField
                  id="max_projects"
                  name="max_projects"
                  label="Tope"
                  type="number"
                  min={0}
                  error={errors.max_projects}
                />
                <SelectField
                  id="is_available"
                  name="is_available"
                  label="Disponible"
                  required
                  defaultValue="1"
                  options={[
                    { value: '1', label: 'Sí' },
                    { value: '0', label: 'No' },
                  ]}
                />
                <InputField
                  id="notes"
                  name="notes"
                  label="Notas"
                  error={errors.notes}
                  fieldClassName="sm:col-span-2"
                />
              </div>

              <DialogFooter className="m-0 shrink-0 rounded-none border-t border-border px-6 py-4">
                <DialogClose
                  render={<Button type="button" variant="outline" />}
                >
                  Cancelar
                </DialogClose>
                <Button type="submit" disabled={processing}>
                  {processing ? 'Guardando...' : 'Guardar'}
                </Button>
              </DialogFooter>
            </>
          )}
        </Form>
      </DialogContent>
    </Dialog>
  );
};
