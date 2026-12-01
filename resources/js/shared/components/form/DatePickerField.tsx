import { useState, type ReactNode } from 'react';
import { format } from 'date-fns';
import { es as dateFnsEs } from 'date-fns/locale';
import { CalendarIcon } from 'lucide-react';
import { es } from 'react-day-picker/locale';
import { cn } from 'cn';
import { Button } from '@/shared/components/ui/button';
import { Calendar } from '@/shared/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/shared/components/ui/popover';
import { FormField, fieldDescribedBy } from './FormField';

const parseIsoDateLocal = (value: string): Date | undefined => {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value.trim());
  if (!match) {
    return undefined;
  }

  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
};

const formatIsoDateLocal = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export type DatePickerFieldProps = {
  id: string;
  name?: string;
  label: string;
  error?: string;
  hint?: string;
  info?: ReactNode;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  /** Controlled ISO date `yyyy-MM-dd`. Use `null` or `""` for empty. */
  value?: string | null;
  /** Uncontrolled initial ISO date. */
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  fieldClassName?: string;
};

export const DatePickerField = ({
  id,
  name,
  label,
  error,
  hint,
  info,
  required = false,
  disabled = false,
  placeholder = 'Selecciona una fecha',
  value,
  defaultValue = null,
  onValueChange,
  fieldClassName,
}: DatePickerFieldProps) => {
  const isControlled = value !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = useState<string | null>(
    () => {
      if (!defaultValue) {
        return null;
      }
      return defaultValue;
    },
  );
  const [open, setOpen] = useState(false);

  const selectedIso = isControlled
    ? value === undefined || value === null || value === ''
      ? null
      : value
    : uncontrolledValue;

  const selectedDate = selectedIso ? parseIsoDateLocal(selectedIso) : undefined;

  const describedBy = fieldDescribedBy(id, { error, hint });

  const handleSelect = (date: Date | undefined) => {
    const next = date ? formatIsoDateLocal(date) : null;
    if (!isControlled) {
      setUncontrolledValue(next);
    }
    onValueChange?.(next);
    setOpen(false);
  };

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
      <input type="hidden" name={name} value={selectedIso ?? ''} />

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              id={id}
              type="button"
              variant="outline"
              disabled={disabled}
              className={cn(
                'w-full justify-start text-left font-normal',
                !selectedDate && 'text-muted-foreground',
              )}
              aria-invalid={Boolean(error) || undefined}
              aria-describedby={describedBy}
            />
          }
        >
          <CalendarIcon className="size-4 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {selectedDate
              ? format(selectedDate, 'd MMM yyyy', { locale: dateFnsEs })
              : placeholder}
          </span>
        </PopoverTrigger>

        <PopoverContent align="start" className="w-auto p-0">
          <Calendar
            mode="single"
            locale={es}
            selected={selectedDate}
            onSelect={handleSelect}
            defaultMonth={selectedDate}
            disabled={disabled}
          />
        </PopoverContent>
      </Popover>
    </FormField>
  );
};
