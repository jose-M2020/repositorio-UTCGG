import { useState, type ReactElement, type ReactNode } from 'react';
import { Form } from '@inertiajs/react';
import { generate } from '@/actions/App/Http/Controllers/AcademicPeriodController';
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
import { AcademicTermBoundaryField } from './AcademicTermBoundaryField';
import {
  compareAcademicPeriodCodes,
  countAcademicPeriodsInRange,
} from '../../utils/academicPeriodCode';
import { labelAcademicPeriodBoundary } from '../../utils/academicPeriodLabels';

type GenerateAcademicPeriodsDialogProps = {
  trigger: ReactElement;
  triggerContent: ReactNode;
};

export const GenerateAcademicPeriodsDialog = ({
  trigger,
  triggerContent,
}: GenerateAcademicPeriodsDialogProps) => {
  const [open, setOpen] = useState(false);
  const [fromCode, setFromCode] = useState('');
  const [toCode, setToCode] = useState('');
  const [rangeError, setRangeError] = useState<string | undefined>();

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) {
      setFromCode('');
      setToCode('');
      setRangeError(undefined);
    }
  };

  const validateRange = (from: string, to: string): string | undefined => {
    if (!from || !to) {
      return undefined;
    }

    if (compareAcademicPeriodCodes(from, to) > 0) {
      return 'El fin debe ser igual o posterior al inicio.';
    }

    return undefined;
  };

  const handleFromChange = (code: string) => {
    setFromCode(code);
    setRangeError(validateRange(code, toCode));
  };

  const handleToChange = (code: string) => {
    setToCode(code);
    setRangeError(validateRange(fromCode, code));
  };

  const fromStartLabel = fromCode
    ? labelAcademicPeriodBoundary(fromCode, 'start')
    : null;
  const toEndLabel = toCode
    ? labelAcademicPeriodBoundary(toCode, 'end')
    : null;
  const periodCount =
    fromCode && toCode && !rangeError
      ? countAcademicPeriodsInRange(fromCode, toCode)
      : null;
  const canSubmit = Boolean(fromCode && toCode && !rangeError);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={trigger}>{triggerContent}</DialogTrigger>

      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Generar periodos escolares</DialogTitle>
          <DialogDescription>
            Elige el mes de inicio del primer cuatrimestre y el mes de fin del
            último en el calendario.
          </DialogDescription>
        </DialogHeader>

        <Form
          {...generate.form()}
          className="space-y-6"
          onSuccess={() => handleOpenChange(false)}
          onSubmit={(event) => {
            const error = validateRange(fromCode, toCode);
            if (error || !fromCode || !toCode) {
              event.preventDefault();
              setRangeError(
                error ?? 'Selecciona el inicio y el fin del rango.',
              );
            }
          }}
        >
          {({ errors, processing }) => (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <AcademicTermBoundaryField
                  id="from"
                  name="from"
                  label="Inicio"
                  boundary="start"
                  value={fromCode}
                  onChange={handleFromChange}
                  error={errors.from}
                />
                <AcademicTermBoundaryField
                  id="to"
                  name="to"
                  label="Fin"
                  boundary="end"
                  value={toCode}
                  onChange={handleToChange}
                  error={errors.to}
                />
              </div>

              {rangeError ? (
                <p className="text-sm text-destructive" role="alert">
                  {rangeError}
                </p>
              ) : null}

              {fromStartLabel && toEndLabel && periodCount !== null ? (
                <p className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                  Rango: <strong>{fromStartLabel}</strong> →{' '}
                  <strong>{toEndLabel}</strong>
                  <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">
                    {periodCount === 1
                      ? 'Se generará 1 cuatrimestre.'
                      : `Se generarán ${periodCount} cuatrimestres.`}
                  </span>
                </p>
              ) : null}

              <DialogFooter>
                <DialogClose
                  render={<Button type="button" variant="outline" />}
                >
                  Cancelar
                </DialogClose>
                <Button type="submit" disabled={processing || !canSubmit}>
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
