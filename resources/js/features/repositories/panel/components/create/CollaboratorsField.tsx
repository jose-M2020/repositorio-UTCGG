import { SelectionList } from '@/shared/components';
import { formatUserName } from '@/shared/lib';
import { useCandidates, type CandidateFilters } from '../../hooks/useCandidates';
import { teamEligibility } from '../../utils/teamEligibility';
import { StudentOption } from '../StudentOption';

const MAX_COLLABORATORS = 8;

type CandidateListProps = {
  filters: CandidateFilters;
  selectedIds: number[];
  onSelectedChange: (ids: number[]) => void;
};

type CollaboratorsFieldProps = CandidateListProps & {
  /** Who can collaborate isn't known until there is a lead or a career. */
  isReady: boolean;
  error?: string;
};

const CandidateList = ({
  filters,
  selectedIds,
  onSelectedChange,
}: CandidateListProps) => {
  const candidates = useCandidates(filters);

  return (
    <SelectionList
      label="Alumnos disponibles"
      items={candidates.items}
      getId={(student) => student.id}
      renderItem={(student) => (
        <StudentOption
          name={formatUserName(student)}
          detail={[student.career_name, student.email]
            .filter(Boolean)
            .join(' · ')}
        />
      )}
      searchPlaceholder="Buscar por nombre o correo"
      onSearchChange={candidates.search}
      loading={candidates.loading}
      hasMore={candidates.hasMore}
      onLoadMore={candidates.loadMore}
      emptyText={
        candidates.error ?? 'No hay alumnos disponibles con esa búsqueda.'
      }
      selectedIds={selectedIds}
      onSelectedChange={onSelectedChange}
      multiple
      framed
      max={MAX_COLLABORATORS}
    />
  );
};

/** Label, search and list read as a single field. */
export const CollaboratorsField = ({
  filters,
  isReady,
  selectedIds,
  onSelectedChange,
  error,
}: CollaboratorsFieldProps) => (
  <fieldset className="min-w-0">
    <legend className="float-left text-sm leading-none font-medium text-foreground">
      Colaboradores (opcional)
    </legend>
    {isReady ? (
      <p
        aria-live="polite"
        className="float-right text-xs leading-none text-muted-foreground tabular-nums"
      >
        {selectedIds.length} de {MAX_COLLABORATORS} seleccionados
      </p>
    ) : null}

    <div className="clear-both space-y-2 pt-2">
      {isReady ? (
        <>
          <p className="text-xs text-muted-foreground">
            {teamEligibility({
              openTeam: filters.openTeam,
              hasPeriod: Boolean(filters.periodId),
              careers: 'la misma carrera',
            })}
            .
          </p>
          <CandidateList
            filters={filters}
            selectedIds={selectedIds}
            onSelectedChange={onSelectedChange}
          />
        </>
      ) : (
        <p className="rounded-lg border border-dashed border-border px-3 py-6 text-center text-sm text-muted-foreground">
          Primero elige al alumno titular.
        </p>
      )}
      {error ? (
        <p role="alert" className="text-[0.8rem] font-medium text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  </fieldset>
);
