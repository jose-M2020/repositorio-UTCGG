import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Search } from 'lucide-react';
import { cn } from 'cn';
import {
  Badge,
  Checkbox,
  RadioGroup,
  RadioGroupItem,
} from '@/shared/components/ui';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/shared/components/ui/input-group';

export type SelectionListProps<T> = {
  items: T[];
  getId: (item: T) => number;
  renderItem: (item: T) => ReactNode;
  selectedIds: number[];
  onSelectedChange: (ids: number[]) => void;
  /** Accessible name of the list. */
  label: string;
  /** Checkboxes when true, radio buttons otherwise. */
  multiple?: boolean;
  /** Max selections in multiple mode. */
  max?: number;
  /** Text shown on the row when it can't be picked; `null` keeps it enabled. */
  getDisabledReason?: (item: T) => string | null;
  searchPlaceholder?: string;
  /** Local mode: text the search matches against (accents and case ignored). */
  filterText?: (item: T) => string;
  /** Remote mode: called on every keystroke; debounce in the caller. */
  onSearchChange?: (term: string) => void;
  loading?: boolean;
  hasMore?: boolean;
  onLoadMore?: () => void;
  emptyText?: string;
  /** Renders one hidden input per selected id (e.g. `user_ids[]`). */
  name?: string;
  /** Keep the search visible while the container scrolls. Default true. */
  stickySearch?: boolean;
  /** One frame for the search and the list, which scrolls on its own. */
  framed?: boolean;
};

const normalize = (value: string) =>
  value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();

const rowClassName = (selected: boolean, disabled: boolean) =>
  cn(
    'flex cursor-pointer items-center gap-3 px-3 py-2.5 transition-colors',
    selected ? 'bg-accent/30' : 'hover:bg-muted/50',
    disabled && 'cursor-not-allowed opacity-60 hover:bg-transparent',
  );

const rowsClassName = 'divide-y divide-border';
const frameClassName = 'rounded-lg border border-border';

export const SelectionList = <T,>({
  items,
  getId,
  renderItem,
  selectedIds,
  onSelectedChange,
  label,
  multiple = false,
  max,
  getDisabledReason,
  searchPlaceholder = 'Buscar',
  filterText,
  onSearchChange,
  loading = false,
  hasMore = false,
  onLoadMore,
  emptyText = 'Sin resultados.',
  name,
  stickySearch = true,
  framed = false,
}: SelectionListProps<T>) => {
  const [query, setQuery] = useState('');
  const sentinelRef = useRef<HTMLDivElement>(null);
  const term = normalize(query);
  const visible =
    filterText && term
      ? items.filter((item) => normalize(filterText(item)).includes(term))
      : items;
  const limitReached =
    multiple && max !== undefined && selectedIds.length >= max;

  useEffect(() => {
    const node = sentinelRef.current;

    if (!node || !hasMore || loading || !onLoadMore) {
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        onLoadMore();
      }
    });
    observer.observe(node);

    return () => observer.disconnect();
  }, [hasMore, loading, onLoadMore]);

  const handleSearch = (value: string) => {
    setQuery(value);
    onSearchChange?.(value);
  };

  const toggle = (id: number) =>
    onSelectedChange(
      selectedIds.includes(id)
        ? selectedIds.filter((value) => value !== id)
        : [...selectedIds, id],
    );

  const renderRow = (item: T) => {
    const id = getId(item);
    const selected = selectedIds.includes(id);
    const reason = getDisabledReason?.(item) ?? null;
    const disabled = reason !== null || (limitReached && !selected);

    return (
      <label key={id} className={rowClassName(selected, disabled)}>
        {multiple ? (
          <Checkbox
            checked={selected}
            disabled={disabled}
            onCheckedChange={() => toggle(id)}
          />
        ) : (
          <RadioGroupItem value={String(id)} disabled={disabled} />
        )}
        <span className="min-w-0 flex-1">{renderItem(item)}</span>
        {reason ? <Badge variant="outline">{reason}</Badge> : null}
      </label>
    );
  };

  const listClassName = cn(rowsClassName, !framed && frameClassName);
  let list: ReactNode;

  if (visible.length === 0) {
    list = (
      <p
        className={cn(
          'px-3 py-6 text-center text-sm text-muted-foreground',
          !framed && 'rounded-lg border border-dashed border-border',
        )}
      >
        {loading ? 'Cargando…' : emptyText}
      </p>
    );
  } else if (multiple) {
    list = (
      <div role="group" aria-label={label} className={listClassName}>
        {visible.map(renderRow)}
      </div>
    );
  } else {
    list = (
      <RadioGroup
        aria-label={label}
        value={selectedIds[0] != null ? String(selectedIds[0]) : null}
        onValueChange={(value) => onSelectedChange([Number(value)])}
        className={cn('gap-0', listClassName)}
      >
        {visible.map(renderRow)}
      </RadioGroup>
    );
  }

  return (
    <div
      className={cn(
        'flex min-h-0 flex-1 flex-col',
        framed ? cn('overflow-hidden', frameClassName) : 'gap-3',
      )}
    >
      <div
        className={cn(
          framed && 'border-b border-border p-2',
          stickySearch && !framed && 'sticky top-0 z-10 bg-popover py-1',
        )}
      >
        <InputGroup>
          <InputGroupAddon>
            <Search aria-hidden="true" />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            value={query}
            onChange={(event) => handleSearch(event.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
          />
        </InputGroup>
      </div>

      <div className={framed ? 'max-h-80 overflow-y-auto' : 'contents'}>
        {list}

        {hasMore ? (
          <div
            ref={sentinelRef}
            className="py-2 text-center text-xs text-muted-foreground"
          >
            {loading ? 'Cargando más…' : null}
          </div>
        ) : null}
      </div>

      {name
        ? selectedIds.map((id) => (
            <input key={id} type="hidden" name={name} value={id} />
          ))
        : null}
    </div>
  );
};
