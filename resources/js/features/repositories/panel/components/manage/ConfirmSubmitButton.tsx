import { Form } from '@inertiajs/react';
import { useState, type ComponentProps } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Button,
} from '@/shared/components/ui';

type ConfirmSubmitButtonProps = {
  form: Omit<ComponentProps<typeof Form>, 'children'>;
  title: string;
  description: string;
  confirmLabel: string;
  triggerLabel: string;
  triggerVariant?: ComponentProps<typeof Button>['variant'];
  triggerSize?: ComponentProps<typeof Button>['size'];
};

export const ConfirmSubmitButton = ({
  form,
  title,
  description,
  confirmLabel,
  triggerLabel,
  triggerVariant = 'outline',
  triggerSize = 'sm',
}: ConfirmSubmitButtonProps) => {
  const [open, setOpen] = useState(false);
  const { onSuccess: formOnSuccess, ...formRest } = form;

  const handleSuccess: NonNullable<ComponentProps<typeof Form>['onSuccess']> = (
    page,
  ) => {
    setOpen(false);
    formOnSuccess?.(page);
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger
        render={
          <Button type="button" variant={triggerVariant} size={triggerSize} />
        }
      >
        {triggerLabel}
      </AlertDialogTrigger>
      <AlertDialogContent size="sm">
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <Form {...formRest} onSuccess={handleSuccess}>
            {({ processing }) => (
              <AlertDialogAction
                type="submit"
                variant="destructive"
                disabled={processing}
              >
                {processing ? 'Guardando…' : confirmLabel}
              </AlertDialogAction>
            )}
          </Form>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

type ConfirmSubmitMenuProps = {
  form: Omit<ComponentProps<typeof Form>, 'children'>;
  title: string;
  description: string;
  confirmLabel: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export const ConfirmSubmitDialog = ({
  form,
  title,
  description,
  confirmLabel,
  open,
  onOpenChange,
}: ConfirmSubmitMenuProps) => {
  const { onSuccess: formOnSuccess, ...formRest } = form;

  const handleSuccess: NonNullable<ComponentProps<typeof Form>['onSuccess']> = (
    page,
  ) => {
    onOpenChange(false);
    formOnSuccess?.(page);
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent size="sm">
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <Form {...formRest} onSuccess={handleSuccess}>
            {({ processing }) => (
              <AlertDialogAction
                type="submit"
                variant="destructive"
                disabled={processing}
              >
                {processing ? 'Guardando…' : confirmLabel}
              </AlertDialogAction>
            )}
          </Form>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
