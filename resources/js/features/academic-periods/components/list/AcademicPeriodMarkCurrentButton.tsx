import { useState } from 'react';
import { Form } from '@inertiajs/react';
import { CheckCircle2 } from 'lucide-react';
import { markCurrent } from '@/actions/App/Http/Controllers/AcademicPeriodController';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
  Button,
} from '@/shared/components/ui';
import type { AcademicPeriodItem } from '../../types';

type AcademicPeriodMarkCurrentButtonProps = {
  academicPeriod: AcademicPeriodItem;
};

export const AcademicPeriodMarkCurrentButton = ({
  academicPeriod,
}: AcademicPeriodMarkCurrentButtonProps) => {
  const [open, setOpen] = useState(false);
  const label = academicPeriod.code;

  const handleSuccess = () => {
    setOpen(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={`Marcar ${label} como actual`}
          />
        }
      >
        <CheckCircle2 aria-hidden="true" />
      </AlertDialogTrigger>

      <AlertDialogContent size="sm">
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 aria-hidden="true" />
          </AlertDialogMedia>
          <AlertDialogTitle className="font-normal">
            ¿Marcar{' '}
            <span className="font-semibold text-foreground">{label}</span> como
            periodo actual?
          </AlertDialogTitle>
          <AlertDialogDescription>
            Si hay otro periodo marcado como actual, pasará a cerrado.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <Form
            {...markCurrent.form(academicPeriod.id)}
            onSuccess={handleSuccess}
          >
            {({ processing }) => (
              <AlertDialogAction type="submit" disabled={processing}>
                {processing ? 'Guardando...' : 'Marcar actual'}
              </AlertDialogAction>
            )}
          </Form>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
