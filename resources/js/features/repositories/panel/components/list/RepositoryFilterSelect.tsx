import { cn } from 'cn';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui';
import type { RepositoryFilterOption } from '../../types/api';

type RepositoryFilterSelectProps = {
  label: string;
  /** Option that removes the filter, e.g. "Todas las carreras". */
  allLabel: string;
  value: string;
  options: RepositoryFilterOption[];
  onChange: (value: string) => void;
};

export const RepositoryFilterSelect = ({
  label,
  allLabel,
  value,
  options,
  onChange,
}: RepositoryFilterSelectProps) => {
  // With a single option the filter would not change the list.
  if (options.length < 2 && value === '') {
    return null;
  }

  const items = [{ value: null, label: allLabel }, ...options];

  return (
    <Select
      items={items}
      value={value === '' ? null : value}
      onValueChange={(next: string | null) => onChange(next ?? '')}
    >
      <SelectTrigger
        aria-label={label}
        className={cn(
          'w-full bg-card data-[size=default]:h-9 sm:w-auto sm:max-w-56',
          value !== '' && 'border-primary bg-accent/30',
        )}
      >
        <SelectValue className="min-w-0 truncate" />
      </SelectTrigger>
      <SelectContent
        align="start"
        alignItemWithTrigger={false}
        className="w-auto max-w-[calc(100vw-2rem)] min-w-(--anchor-width)"
      >
        {items.map((item) => (
          <SelectItem key={item.value ?? 'all'} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
