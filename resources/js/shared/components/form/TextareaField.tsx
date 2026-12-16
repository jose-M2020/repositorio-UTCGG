import type { ComponentProps, ReactNode } from 'react';
import { cn } from 'cn';
import { Textarea } from '@/shared/components/ui';
import { FormField, fieldDescribedBy } from './FormField';

const lockedFieldClassName =
  'cursor-not-allowed caret-transparent border-border bg-muted text-muted-foreground opacity-100 placeholder:text-muted-foreground/70 dark:bg-muted';

export type TextareaFieldProps = Omit<ComponentProps<'textarea'>, 'id'> & {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  info?: ReactNode;
  fieldClassName?: string;
};

export const TextareaField = ({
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
  ...textareaProps
}: TextareaFieldProps) => {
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
      <Textarea
        id={id}
        required={required}
        disabled={disabled}
        readOnly={readOnly}
        {...textareaProps}
        className={cn(isLocked && lockedFieldClassName, className)}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={describedBy}
      />
    </FormField>
  );
};
