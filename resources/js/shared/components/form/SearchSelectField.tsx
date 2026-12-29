import { useState, type ReactNode, type UIEvent } from 'react';
import { Combobox as ComboboxPrimitive } from '@base-ui/react';
import { X } from 'lucide-react';
import { cn } from 'cn';
import { Button } from '@/shared/components/ui/button';
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
} from '@/shared/components/ui/combobox';
import { FormField, fieldDescribedBy } from './FormField';

/** Distance to the end of the list, in pixels, that asks for the next page. */
const LOAD_MORE_OFFSET = 80;

export type SearchSelectFieldProps<T> = {
  id: string;
  label: string;
  /** Results of the current search: the caller does the filtering. */
  items: T[];
  value: T | null;
  onValueChange: (value: T | null) => void;
  /** Called on every keystroke; debounce in the caller. */
  onSearchChange: (term: string) => void;
  itemToStringLabel: (item: T) => string;
  getItemKey: (item: T) => string | number;
  /** Row content when the label alone isn't enough. */
  renderItem?: (item: T) => ReactNode;
  loading?: boolean;
  hasMore?: boolean;
  onLoadMore?: () => void;
  searchError?: string | null;
  placeholder?: string;
  searchPlaceholder?: string;
  /** Shown when there is nothing to choose from, before searching. */
  emptyText?: string;
  /** Shown when the search has no results. */
  noMatchesText?: string;
  error?: string;
  hint?: string;
  info?: ReactNode;
  required?: boolean;
  disabled?: boolean;
  fieldClassName?: string;
};

/** Select for one option of a long list, with a remote search inside. */
export const SearchSelectField = <T,>({
  id,
  label,
  items,
  value,
  onValueChange,
  onSearchChange,
  itemToStringLabel,
  getItemKey,
  renderItem,
  loading = false,
  hasMore = false,
  onLoadMore,
  searchError,
  placeholder = 'Seleccionar',
  searchPlaceholder = 'Buscar',
  emptyText = 'No hay opciones.',
  noMatchesText = 'No se encontraron resultados.',
  error,
  hint,
  info,
  required = false,
  disabled = false,
  fieldClassName,
}: SearchSelectFieldProps<T>) => {
  const [query, setQuery] = useState('');
  const emptyMessage = query.trim() ? noMatchesText : emptyText;

  const handleQueryChange = (next: string) => {
    setQuery(next);
    onSearchChange(next);
  };

  const handleListScroll = ({ currentTarget }: UIEvent<HTMLElement>) => {
    const { scrollHeight, scrollTop, clientHeight } = currentTarget;

    if (
      hasMore &&
      !loading &&
      scrollHeight - scrollTop - clientHeight < LOAD_MORE_OFFSET
    ) {
      onLoadMore?.();
    }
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
      <Combobox
        items={items}
        value={value}
        onValueChange={onValueChange}
        inputValue={query}
        onInputValueChange={handleQueryChange}
        filter={null}
        itemToStringLabel={itemToStringLabel}
        isItemEqualToValue={(a, b) => getItemKey(a) === getItemKey(b)}
        disabled={disabled}
      >
        <div className="relative">
          <ComboboxTrigger
            id={id}
            render={<Button variant="outline" />}
            className="w-full justify-between bg-transparent font-normal data-placeholder:text-muted-foreground"
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={fieldDescribedBy(id, { error, hint })}
          >
            <span className={cn('truncate', value && 'pr-7')}>
              <ComboboxValue placeholder={placeholder} />
            </span>
          </ComboboxTrigger>
          <ComboboxPrimitive.Clear
            render={<Button variant="ghost" size="icon-xs" />}
            aria-label={`Quitar ${label.toLowerCase()}`}
            className="absolute inset-y-0 right-8 my-auto"
          >
            <X aria-hidden="true" />
          </ComboboxPrimitive.Clear>
        </div>
        <ComboboxContent className="min-w-(--anchor-width)">
          <ComboboxInput
            showTrigger={false}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
          />
          <ComboboxEmpty>
            {loading ? 'Buscando…' : (searchError ?? emptyMessage)}
          </ComboboxEmpty>
          <ComboboxList onScroll={handleListScroll}>
            {(item: T) => (
              <ComboboxItem key={getItemKey(item)} value={item}>
                {renderItem ? renderItem(item) : itemToStringLabel(item)}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </FormField>
  );
};
