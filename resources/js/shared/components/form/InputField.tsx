import type { ComponentProps, ReactNode } from 'react';
import { cn } from 'cn';
import { Input } from '@/shared/components/ui';
import { FormField, fieldDescribedBy } from './FormField';

const lockedFieldClassName =
  'cursor-not-allowed caret-transparent border-border bg-muted text-muted-foreground opacity-100 placeholder:text-muted-foreground/70 dark:bg-muted';

export type InputFieldProps = Omit<ComponentProps<'input'>, 'id'> & {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  info?: ReactNode;
  fieldClassName?: string;
};

export const InputField = ({
  id,
  label,
  error,
  hint,
  info,
  required,
  fieldClassName,
  className,
  disabled,
  readOnly,
  'aria-describedby': ariaDescribedBy,
  ...inputProps
}: InputFieldProps) => {
  const describedBy = ariaDescribedBy ?? fieldDescribedBy(id, { error, hint });
  const isLocked = Boolean(disabled || readOnly);

  return (
    <FormField
      id={id}
      label={label}
      error={error}
      hint={hint}
      info={info}
      required={required}
      className={fieldClassName}
    >
      <Input
        id={id}
        required={required}
        disabled={disabled}
        readOnly={readOnly}
        {...inputProps}
        className={cn(isLocked && lockedFieldClassName, className)}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={describedBy}
      />
    </FormField>
  );
};
