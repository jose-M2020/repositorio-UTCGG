import { useState, type ReactNode } from 'react';
import { cn } from 'cn';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui';
import { FormField, fieldDescribedBy } from './FormField';

const lockedTriggerClassName =
  'cursor-not-allowed border-border bg-muted text-muted-foreground opacity-100 [&_svg]:text-muted-foreground';

export type SelectOption = {
  value: string;
  label: string;
  disabled?: boolean;
};

export type SelectFieldProps = {
  id: string;
  name?: string;
  label: string;
  options: SelectOption[];
  placeholder?: string;
  error?: string;
  hint?: string;
  info?: ReactNode;
  required?: boolean;
  disabled?: boolean;
  /** Keep the label for a11y but hide it visually (e.g. dense table cells). */
  hideLabel?: boolean;
  /** Controlled value. Use `null` or `""` for placeholder. */
  value?: string | null;
  /** Uncontrolled initial value. */
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  fieldClassName?: string;
  triggerClassName?: string;
  'aria-label'?: string;
};

const toSelectValue = (value: string | null | undefined): string | null => {
  if (value === undefined || value === null || value === '') {
    return null;
  }

  return value;
};

export const SelectField = ({
  id,
  name,
  label,
  options,
  placeholder = 'Seleccionar',
  error,
  hint,
  info,
  required = false,
  disabled = false,
  hideLabel = false,
  value,
  defaultValue = null,
  onValueChange,
  fieldClassName,
  triggerClassName,
  'aria-label': ariaLabel,
}: SelectFieldProps) => {
  const isControlled = value !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = useState<string | null>(
    toSelectValue(defaultValue),
  );

  const selectedValue = isControlled ? toSelectValue(value) : uncontrolledValue;

  const describedBy = fieldDescribedBy(id, { error, hint });

  const handleValueChange = (nextValue: string | null) => {
    if (!isControlled) {
      setUncontrolledValue(nextValue);
    }
    onValueChange?.(nextValue);
  };

  return (
    <FormField
      id={id}
      label={label}
      error={error}
      hint={hint}
      info={info}
      required={required}
      hideLabel={hideLabel}
      className={fieldClassName}
    >
      <Select
        name={name}
        required={required}
        items={options}
        value={selectedValue}
        onValueChange={handleValueChange}
        disabled={disabled}
      >
        <SelectTrigger
          id={id}
          className={cn(
            'w-full',
            disabled && lockedTriggerClassName,
            triggerClassName,
          )}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          aria-label={ariaLabel}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false}>
          {options.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              disabled={option.disabled}
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FormField>
  );
};
