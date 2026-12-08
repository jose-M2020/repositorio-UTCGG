import { type ReactNode } from 'react';
import { cn } from 'cn';
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from '@/shared/components/ui/combobox';
import { FormField, fieldDescribedBy } from './FormField';

export type ComboboxFieldProps<T> = {
  id: string;
  label: string;
  items: T[];
  value: T[];
  onValueChange: (value: T[]) => void;
  /** Full label for list items and accessibility. */
  itemToStringLabel: (item: T) => string;
  /** Short label inside chips. Defaults to `itemToStringLabel`. */
  itemToChipLabel?: (item: T) => string;
  getItemKey: (item: T) => string | number;
  isItemEqualToValue?: (a: T, b: T) => boolean;
  placeholder?: string;
  emptyText?: string;
  error?: string;
  hint?: string;
  info?: ReactNode;
  required?: boolean;
  disabled?: boolean;
  fieldClassName?: string;
  chipsClassName?: string;
  'aria-label'?: string;
};

export const ComboboxField = <T,>({
  id,
  label,
  items,
  value,
  onValueChange,
  itemToStringLabel,
  itemToChipLabel,
  getItemKey,
  isItemEqualToValue,
  placeholder = 'Buscar…',
  emptyText = 'No se encontraron resultados.',
  error,
  hint,
  info,
  required = false,
  disabled = false,
  fieldClassName,
  chipsClassName,
  'aria-label': ariaLabel,
}: ComboboxFieldProps<T>) => {
  const anchor = useComboboxAnchor();
  const describedBy = fieldDescribedBy(id, { error, hint });
  const chipLabel = itemToChipLabel ?? itemToStringLabel;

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
      <Combobox
        multiple
        items={items}
        value={value}
        onValueChange={onValueChange}
        itemToStringLabel={itemToStringLabel}
        isItemEqualToValue={isItemEqualToValue}
        disabled={disabled}
      >
        <ComboboxChips
          ref={anchor}
          className={cn('min-h-10 w-full', chipsClassName)}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          aria-label={
            ariaLabel ??
            (value.length > 0 ? `${label} seleccionados` : undefined)
          }
        >
          <ComboboxValue>
            {(selected: T[]) => (
              <>
                {selected.map((item) => (
                  <ComboboxChip
                    key={getItemKey(item)}
                    aria-label={itemToStringLabel(item)}
                  >
                    {chipLabel(item)}
                  </ComboboxChip>
                ))}
                <ComboboxChipsInput
                  id={id}
                  placeholder={selected.length > 0 ? '' : placeholder}
                  aria-invalid={Boolean(error) || undefined}
                  aria-label={ariaLabel ?? `Buscar ${label.toLowerCase()}`}
                  disabled={disabled}
                />
              </>
            )}
          </ComboboxValue>
        </ComboboxChips>
        <ComboboxContent anchor={anchor} className="w-(--anchor-width)">
          <ComboboxEmpty>{emptyText}</ComboboxEmpty>
          <ComboboxList>
            {(item: T) => (
              <ComboboxItem key={getItemKey(item)} value={item}>
                {itemToStringLabel(item)}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </FormField>
  );
};
