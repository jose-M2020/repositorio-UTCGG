import { useState, type ReactElement, type ReactNode } from 'react';
import { Form } from '@inertiajs/react';
import { generate } from '@/actions/App/Http/Controllers/AcademicPeriodController';
import { InputField } from '@/shared/components/form';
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

type GenerateAcademicPeriodsDialogProps = {
  trigger: ReactElement;
  triggerContent: ReactNode;
};

export const GenerateAcademicPeriodsDialog = ({
  trigger,
  triggerContent,
}: GenerateAcademicPeriodsDialogProps) => {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger}>{triggerContent}</DialogTrigger>

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Generar periodos escolares</DialogTitle>
          <DialogDescription>
            Crea periodos consecutivos (3 por año) con fechas por defecto
            editables despues.
          </DialogDescription>
        </DialogHeader>

        <Form
          {...generate.form()}
          className="space-y-6"
          onSuccess={() => setOpen(false)}
        >
          {({ errors, processing }) => (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <InputField
                  id="from"
                  name="from"
                  label="Desde"
                  required
                  placeholder="2024-3"
                  error={errors.from}
                />
                <InputField
                  id="to"
                  name="to"
                  label="Hasta"
                  required
                  placeholder="2030-2"
                  error={errors.to}
                />
              </div>
              <DialogFooter>
                <DialogClose
                  render={<Button type="button" variant="outline" />}
                >
                  Cancelar
                </DialogClose>
                <Button type="submit" disabled={processing}>
                  {processing ? 'Generando...' : 'Generar'}
                </Button>
              </DialogFooter>
            </>
          )}
        </Form>
      </DialogContent>
    </Dialog>
  );
};
