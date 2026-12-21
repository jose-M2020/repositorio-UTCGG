import { Search } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { cn } from 'cn';
import {
  Avatar,
  AvatarFallback,
  Badge,
  Checkbox,
  Progress,
  RadioGroup,
  RadioGroupItem,
} from '@/shared/components/ui';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/shared/components/ui/input-group';
import type { EligibleAdvisorOption } from '../../../../../shared/types';
import { initialsFromName } from '../../format';

type AdvisorPickerListProps = {
  advisors: EligibleAdvisorOption[];
  selectedIds: number[];
  onToggle: (id: number) => void;
  /** Checkbox list when true, radio list otherwise. */
  multiple?: boolean;
  /** Max number of selections (multiple mode). */
  maxSelected?: number;
  canOverride: boolean;
};

const normalize = (value: string) =>
  value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

const AdvisorOptionBody = ({ advisor }: { advisor: EligibleAdvisorOption }) => {
  const isFull = advisor.load >= advisor.capacity;
  const percent =
    advisor.capacity > 0
      ? Math.min(100, Math.round((advisor.load / advisor.capacity) * 100))
      : 100;

  return (
    <>
      <Avatar size="sm">
        <AvatarFallback>{initialsFromName(advisor.name)}</AvatarFallback>
      </Avatar>
      <span className="min-w-0 flex-1 space-y-1">
        <span className="flex items-center gap-2">
          <span className="truncate text-sm font-medium text-foreground">
            {advisor.name}
          </span>
          {isFull ? <Badge variant="destructive">Cupo lleno</Badge> : null}
        </span>
        <Progress
          value={percent}
          aria-label={`Carga de ${advisor.name}`}
          className="gap-1"
        >
          <span className="text-xs text-muted-foreground tabular-nums">
            {advisor.load}/{advisor.capacity} proyectos
          </span>
        </Progress>
      </span>
    </>
  );
};

const rowClassName = (selected: boolean, disabled: boolean) =>
  cn(
    'flex cursor-pointer items-center gap-3 px-3 py-2.5 transition-colors',
    selected ? 'bg-accent/30' : 'hover:bg-muted/50',
    disabled && 'cursor-not-allowed opacity-60 hover:bg-transparent',
  );

export const AdvisorPickerList = ({
  advisors,
  selectedIds,
  onToggle,
  multiple = false,
  maxSelected = 1,
  canOverride,
}: AdvisorPickerListProps) => {
  const [query, setQuery] = useState('');
  const term = normalize(query.trim());
  const filtered = term
    ? advisors.filter((advisor) => normalize(advisor.name).includes(term))
    : advisors;
  const limitReached = multiple && selectedIds.length >= maxSelected;

  const isDisabled = (advisor: EligibleAdvisorOption) => {
    const blockedByCapacity = advisor.load >= advisor.capacity && !canOverride;
    const blockedByLimit = limitReached && !selectedIds.includes(advisor.id);

    return blockedByCapacity || blockedByLimit;
  };

  let list: ReactNode;

  if (multiple) {
    list = (
      <div
        role="group"
        aria-label="Docentes elegibles"
        className="divide-y divide-border rounded-lg border border-border"
      >
        {filtered.map((advisor) => {
          const selected = selectedIds.includes(advisor.id);
          const disabled = isDisabled(advisor);

          return (
            <label
              key={advisor.id}
              className={rowClassName(selected, disabled)}
            >
              <Checkbox
                checked={selected}
                disabled={disabled}
                onCheckedChange={() => onToggle(advisor.id)}
              />
              <AdvisorOptionBody advisor={advisor} />
            </label>
          );
        })}
      </div>
    );
  } else {
    list = (
      <RadioGroup
        aria-label="Docentes elegibles"
        value={selectedIds[0] != null ? String(selectedIds[0]) : null}
        onValueChange={(value) => onToggle(Number(value))}
        className="gap-0 divide-y divide-border rounded-lg border border-border"
      >
        {filtered.map((advisor) => {
          const selected = selectedIds.includes(advisor.id);
          const disabled = isDisabled(advisor);

          return (
            <label
              key={advisor.id}
              className={rowClassName(selected, disabled)}
            >
              <RadioGroupItem value={String(advisor.id)} disabled={disabled} />
              <AdvisorOptionBody advisor={advisor} />
            </label>
          );
        })}
      </RadioGroup>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <InputGroup>
        <InputGroupAddon>
          <Search aria-hidden="true" />
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar docente por nombre"
          aria-label="Buscar docente"
        />
      </InputGroup>

      {filtered.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border px-3 py-6 text-center text-sm text-muted-foreground">
          {advisors.length === 0
            ? 'No hay docentes elegibles en este periodo.'
            : 'Ningún docente coincide con la búsqueda.'}
        </p>
      ) : (
        list
      )}
    </div>
  );
};
