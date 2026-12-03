import { useEffect, useRef, useState } from 'react';
import { ChevronDownIcon, UsersIcon } from 'lucide-react';
import { InputField, SelectField } from '@/shared/components/form';
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  Button,
  Checkbox,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Skeleton,
  Spinner,
} from '@/shared/components/ui';
import { cn } from 'cn';
import { usePreviewCandidates } from '../../hooks/usePreviewCandidates';
import type { CareerOption } from '../../types';
import {
  MAX_TERMS,
  type PreviewCandidate,
} from '../../types/enrollmentPreview';

type EnrollByGroupPanelProps = {
  periodId: number;
  careers: CareerOption[];
  enabled: boolean;
  onSelectionChange: (selected: PreviewCandidate[], total: number) => void;
};

type GroupFilters = {
  careerId: string;
  currentTerm: string;
  generation: string;
  planAlignedOnly: boolean;
  query: string;
};

const INITIAL_FILTERS: GroupFilters = {
  careerId: '',
  currentTerm: '',
  generation: '',
  planAlignedOnly: true,
  query: '',
};

const TERM_OPTIONS = Array.from({ length: MAX_TERMS }, (_, index) => {
  const term = index + 1;
  return { value: String(term), label: String(term) };
});

export const EnrollByGroupPanel = ({
  periodId,
  careers,
  enabled,
  onSelectionChange,
}: EnrollByGroupPanelProps) => {
  const [filters, setFilters] = useState<GroupFilters>(INITIAL_FILTERS);
  const [extraOpen, setExtraOpen] = useState(false);
  const [deselectedIds, setDeselectedIds] = useState<Set<number>>(new Set());
  const [skipIncoming, setSkipIncoming] = useState(false);
  const checklistRef = useRef<HTMLUListElement | null>(null);
  const previousIdsRef = useRef<number[]>([]);

  const previewFilters = {
    career_id: filters.careerId ? Number(filters.careerId) : null,
    current_term: filters.currentTerm ? Number(filters.currentTerm) : null,
    generation: filters.generation.trim() || null,
    plan_aligned: filters.planAlignedOnly,
    q: filters.query.trim() || null,
  };

  const patchFilters = (patch: Partial<GroupFilters>) => {
    setFilters((current) => ({ ...current, ...patch }));
  };

  const {
    candidates,
    total,
    loading,
    loadingMore,
    error,
    hasMore,
    loadMore,
    retry,
  } = usePreviewCandidates({
    periodId,
    enabled,
    filters: previewFilters,
    perPage: 40,
  });

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const previousIds = previousIdsRef.current;
    const nextIds = candidates.map((item) => item.id);
    const replaced =
      previousIds.length === 0 ||
      nextIds.length < previousIds.length ||
      !previousIds.every((id, index) => nextIds[index] === id);

    if (replaced && !loading) {
      setDeselectedIds(new Set());
      setSkipIncoming(false);
    } else if (skipIncoming) {
      const newcomers = nextIds.filter((id) => !previousIds.includes(id));
      if (newcomers.length > 0) {
        setDeselectedIds((current) => {
          const next = new Set(current);
          for (const id of newcomers) {
            next.add(id);
          }
          return next;
        });
      }
    }

    previousIdsRef.current = nextIds;
  }, [candidates, enabled, loading, skipIncoming]);

  const selectedCandidates = candidates.filter(
    (candidate) => !deselectedIds.has(candidate.id),
  );

  const onSelectionChangeRef = useRef(onSelectionChange);
  onSelectionChangeRef.current = onSelectionChange;

  useEffect(() => {
    onSelectionChangeRef.current(
      candidates.filter((candidate) => !deselectedIds.has(candidate.id)),
      total,
    );
  }, [candidates, deselectedIds, total]);

  const outOfPlanCount = selectedCandidates.filter(
    (candidate) => !candidate.plan_aligned,
  ).length;
  const activeExtraFilters =
    Number(Boolean(filters.generation.trim())) +
    Number(Boolean(filters.query.trim()));

  const careerLabel = careers.find(
    (career) => String(career.id) === filters.careerId,
  )?.name;

  const filterSummary = [
    careerLabel ? `Carrera: ${careerLabel}` : null,
    filters.currentTerm ? `${filters.currentTerm}.º cuatrimestre` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  const handleToggle = (userId: number, checked: boolean) => {
    setDeselectedIds((current) => {
      const next = new Set(current);
      if (checked) {
        next.delete(userId);
      } else {
        next.add(userId);
      }
      return next;
    });
  };

  const handleIncludeLoaded = () => {
    setSkipIncoming(false);
    setDeselectedIds(new Set());
  };

  const handleExcludeLoaded = () => {
    setSkipIncoming(true);
    setDeselectedIds(new Set(candidates.map((item) => item.id)));
  };

  const handleClearFilters = () => {
    setFilters({ ...INITIAL_FILTERS, planAlignedOnly: false });
  };

  const handleChecklistScroll = () => {
    const node = checklistRef.current;
    if (!node || loading || loadingMore || !hasMore) {
      return;
    }
    const remaining = node.scrollHeight - node.scrollTop - node.clientHeight;
    if (remaining < 48) {
      loadMore();
    }
  };

  const initialLoading = loading && candidates.length === 0;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="shrink-0 space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <SelectField
              id="cohort_career_id"
              label="Carrera"
              value={filters.careerId || null}
              onValueChange={(value) =>
                patchFilters({ careerId: value ?? '' })
              }
              placeholder="Todas las carreras"
              options={careers.map((career) => ({
                value: String(career.id),
                label: `${career.code} — ${career.name}`,
              }))}
            />
            {filters.careerId ? (
              <button
                type="button"
                className="text-xs text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
                onClick={() => patchFilters({ careerId: '' })}
              >
                Ver todas
              </button>
            ) : null}
          </div>
          <div className="space-y-1.5">
            <SelectField
              id="cohort_current_term"
              label="Cuatrimestre del alumno"
              value={filters.currentTerm || null}
              onValueChange={(value) =>
                patchFilters({ currentTerm: value ?? '' })
              }
              placeholder="Todos"
              options={TERM_OPTIONS}
            />
            {filters.currentTerm ? (
              <button
                type="button"
                className="text-xs text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
                onClick={() => patchFilters({ currentTerm: '' })}
              >
                Ver todos los cuatrimestres
              </button>
            ) : null}
          </div>
        </div>

        <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border px-3 py-3">
          <Checkbox
            checked={filters.planAlignedOnly}
            onCheckedChange={(checked) =>
              patchFilters({ planAlignedOnly: checked === true })
            }
            aria-describedby="plan-aligned-help"
            className="mt-0.5"
          />
          <span className="space-y-1">
            <span className="block text-sm font-medium text-foreground">
              Solo alumnos que cursan este proyecto según su plan
            </span>
            <span
              id="plan-aligned-help"
              className="block text-xs leading-relaxed text-muted-foreground"
            >
              El plan de su carrera pide este proyecto en el cuatrimestre que
              cursan.
            </span>
          </span>
        </label>

        <Collapsible open={extraOpen} onOpenChange={setExtraOpen}>
          <CollapsibleTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="gap-2 px-2"
              />
            }
          >
            <ChevronDownIcon
              className={cn(
                'size-4 transition-transform',
                extraOpen && 'rotate-180',
              )}
            />
            Más filtros
            {activeExtraFilters > 0 ? (
              <Badge variant="secondary">{activeExtraFilters}</Badge>
            ) : null}
          </CollapsibleTrigger>
          <CollapsibleContent className="pt-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <InputField
                id="cohort_generation"
                label="Generación"
                value={filters.generation}
                onChange={(event) =>
                  patchFilters({ generation: event.target.value })
                }
                placeholder="2024-2028"
              />
              <InputField
                id="cohort_q"
                label="Nombre o correo"
                value={filters.query}
                onChange={(event) =>
                  patchFilters({ query: event.target.value })
                }
                placeholder="Dentro de este grupo"
              />
            </div>
          </CollapsibleContent>
        </Collapsible>
      </div>

      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
        {initialLoading ? (
          <Skeleton className="h-5 w-48" />
        ) : (
          <p className="text-sm text-foreground">
            {total === 0
              ? 'Sin alumnos'
              : `${selectedCandidates.length} de ${total} se inscribirán`}
            {outOfPlanCount > 0 ? (
              <span className="text-amber-700 dark:text-amber-400">
                {` · ${outOfPlanCount} fuera de plan`}
              </span>
            ) : null}
          </p>
        )}
        {candidates.length > 0 ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={loading}
            onClick={
              selectedCandidates.length === 0
                ? handleIncludeLoaded
                : handleExcludeLoaded
            }
          >
            {selectedCandidates.length === 0 ? 'Marcar todos' : 'Quitar marcas'}
          </Button>
        ) : null}
      </div>

      {error ? (
        <Alert variant="destructive">
          <AlertTitle>No se pudo cargar la lista</AlertTitle>
          <AlertDescription className="flex flex-wrap items-center gap-3">
            <span>{error}</span>
            <Button type="button" variant="outline" size="sm" onClick={retry}>
              Reintentar
            </Button>
          </AlertDescription>
        </Alert>
      ) : null}

      <ul
        ref={checklistRef}
        onScroll={handleChecklistScroll}
        className="min-h-48 flex-1 divide-y divide-border overflow-y-auto rounded-lg border border-border"
      >
        {initialLoading
          ? Array.from({ length: 5 }, (_, index) => (
              <li key={index} className="flex items-start gap-3 px-3 py-2.5">
                <Skeleton className="mt-0.5 size-4 rounded" />
                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3 w-64" />
                </div>
              </li>
            ))
          : null}

        {!initialLoading && !error && candidates.length === 0 ? (
          <li className="p-2">
            <Empty className="border-0 py-10">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <UsersIcon />
                </EmptyMedia>
                <EmptyTitle>
                  {filters.planAlignedOnly
                    ? 'Ningún alumno activo cursa este proyecto ahora'
                    : 'Nadie coincide con estos filtros'}
                </EmptyTitle>
                <EmptyDescription>
                  {filters.planAlignedOnly
                    ? filterSummary ||
                      'Prueba otra carrera o quita el filtro de plan.'
                    : 'Ajusta carrera, cuatrimestre o los filtros extra.'}
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                {filters.planAlignedOnly ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => patchFilters({ planAlignedOnly: false })}
                  >
                    Ver todos los alumnos activos
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    onClick={handleClearFilters}
                  >
                    Limpiar filtros
                  </Button>
                )}
              </EmptyContent>
            </Empty>
          </li>
        ) : null}

        {candidates.map((candidate) => {
          const checked = !deselectedIds.has(candidate.id);
          return (
            <li key={candidate.id}>
              <label className="flex cursor-pointer items-start gap-3 px-3 py-2.5 text-sm hover:bg-muted/50">
                <Checkbox
                  checked={checked}
                  onCheckedChange={(next) =>
                    handleToggle(candidate.id, next === true)
                  }
                  aria-label={`Inscribir a ${candidate.name}`}
                  className="mt-0.5"
                />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-foreground">
                      {candidate.name}
                    </span>
                    {!candidate.plan_aligned ? (
                      <Badge
                        variant="outline"
                        className="border-amber-300 text-amber-800 dark:border-amber-700 dark:text-amber-200"
                      >
                        Fuera de plan
                      </Badge>
                    ) : null}
                  </span>
                  <span className="mt-0.5 block truncate text-muted-foreground">
                    {candidate.email}
                    {candidate.career ? ` · ${candidate.career}` : ''}
                    {candidate.current_term != null
                      ? ` · cuatrimestre ${candidate.current_term}`
                      : ''}
                  </span>
                </span>
              </label>
            </li>
          );
        })}

        {loadingMore ? (
          <li className="flex items-center justify-center gap-2 px-3 py-3 text-xs text-muted-foreground">
            <Spinner className="size-3.5" />
            Cargando más...
          </li>
        ) : null}

        {!loadingMore && hasMore && candidates.length > 0 ? (
          <li className="px-3 py-2 text-xs text-muted-foreground">
            Mostrando {candidates.length} de {total} · sigue bajando para ver
            más
          </li>
        ) : null}
      </ul>
    </div>
  );
};
