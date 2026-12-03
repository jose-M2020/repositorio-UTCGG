import { useEffect, useId, useRef, useState } from 'react';
import { TriangleAlertIcon } from 'lucide-react';
import { Badge, Button, Spinner } from '@/shared/components/ui';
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
import { cn } from 'cn';
import { usePreviewCandidates } from '../../hooks/usePreviewCandidates';
import {
  MAX_ENROLLMENT_SELECTION,
  type PreviewCandidate,
} from '../../types/enrollmentPreview';

type StudentComboboxProps = {
  periodId: number;
  enabled: boolean;
  selected: PreviewCandidate[];
  onChange: (candidates: PreviewCandidate[]) => void;
  autoFocus?: boolean;
};

const candidateLabel = (candidate: PreviewCandidate) =>
  `${candidate.name} ${candidate.email}`;

export const StudentCombobox = ({
  periodId,
  enabled,
  selected,
  onChange,
  autoFocus = false,
}: StudentComboboxProps) => {
  const inputId = useId();
  const anchor = useComboboxAnchor();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);

  const { candidates, loading, total, error } = usePreviewCandidates({
    periodId,
    enabled: enabled && open,
    filters: {
      q: query.trim() || null,
      plan_aligned: false,
      career_id: null,
      current_term: null,
      generation: null,
    },
    perPage: 20,
  });

  useEffect(() => {
    if (!enabled || !autoFocus) {
      return;
    }
    const timeout = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 50);
    return () => window.clearTimeout(timeout);
  }, [enabled, autoFocus]);

  const selectedIds = new Set(selected.map((item) => item.id));
  const atLimit = selected.length >= MAX_ENROLLMENT_SELECTION;

  const handleValueChange = (next: PreviewCandidate[]) => {
    if (next.length > MAX_ENROLLMENT_SELECTION) {
      onChange(next.slice(0, MAX_ENROLLMENT_SELECTION));
      return;
    }
    onChange(next);
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={inputId} className="text-sm font-medium text-foreground">
          Alumnos
        </label>
        {selected.length > 0 ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>{selected.length} seleccionados</span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 px-2"
              onClick={() => onChange([])}
            >
              Quitar todos
            </Button>
          </div>
        ) : null}
      </div>

      <Combobox
        multiple
        items={candidates}
        value={selected}
        onValueChange={handleValueChange}
        inputValue={query}
        onInputValueChange={(value) => setQuery(value)}
        open={open}
        onOpenChange={setOpen}
        itemToStringLabel={candidateLabel}
        isItemEqualToValue={(a, b) => a.id === b.id}
        filter={() => true}
        autoHighlight
      >
        <ComboboxChips
          ref={anchor}
          className="max-h-28 w-full overflow-y-auto"
          aria-label={
            selected.length > 0 ? 'Alumnos seleccionados' : undefined
          }
        >
          <ComboboxValue>
            {(value: PreviewCandidate[]) => (
              <>
                {value.map((candidate) => (
                  <ComboboxChip
                    key={candidate.id}
                    aria-label={candidate.name}
                    title={candidate.email}
                    className={cn(
                      !candidate.plan_aligned &&
                        'bg-amber-100 text-amber-950 dark:bg-amber-950/40 dark:text-amber-100',
                    )}
                  >
                    {!candidate.plan_aligned ? (
                      <TriangleAlertIcon className="size-3.5 shrink-0" />
                    ) : null}
                    <span className="max-w-36 truncate">{candidate.name}</span>
                  </ComboboxChip>
                ))}
                <ComboboxChipsInput
                  id={inputId}
                  ref={inputRef}
                  placeholder={
                    value.length > 0 ? '' : 'Buscar por nombre o correo'
                  }
                />
              </>
            )}
          </ComboboxValue>
        </ComboboxChips>

        <ComboboxContent
          anchor={anchor}
          className="z-100 w-(--anchor-width)"
        >
          {loading && candidates.length === 0 ? (
            <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
              <Spinner />
              Buscando...
            </div>
          ) : null}

          {error ? (
            <div className="px-3 py-4 text-sm text-destructive">{error}</div>
          ) : null}

          <ComboboxEmpty>
            {query.trim()
              ? `Nadie coincide con «${query.trim()}».`
              : 'Nadie coincide.'}
          </ComboboxEmpty>

          <ComboboxList>
            {(candidate: PreviewCandidate) => {
              const alreadySelected = selectedIds.has(candidate.id);
              const disabled = !alreadySelected && atLimit;

              return (
                <ComboboxItem
                  key={candidate.id}
                  value={candidate}
                  disabled={disabled}
                  className="items-start py-2"
                >
                  <span className="min-w-0 flex-1 space-y-0.5">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">{candidate.name}</span>
                      {!candidate.plan_aligned ? (
                        <Badge
                          variant="outline"
                          className="border-amber-300 text-amber-800 dark:border-amber-700 dark:text-amber-200"
                        >
                          Fuera de plan
                        </Badge>
                      ) : null}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {candidate.email}
                      {candidate.career ? ` · ${candidate.career}` : ''}
                      {candidate.current_term != null
                        ? ` · cuatrimestre ${candidate.current_term}`
                        : ''}
                    </span>
                    {disabled ? (
                      <span className="block text-xs text-muted-foreground">
                        Máximo {MAX_ENROLLMENT_SELECTION} alumnos por envío
                      </span>
                    ) : null}
                  </span>
                </ComboboxItem>
              );
            }}
          </ComboboxList>

          {!loading && total > candidates.length ? (
            <p className="border-t border-border px-3 py-2 text-xs text-muted-foreground">
              Refina tu búsqueda para ver más
            </p>
          ) : null}
        </ComboboxContent>
      </Combobox>
    </div>
  );
};
