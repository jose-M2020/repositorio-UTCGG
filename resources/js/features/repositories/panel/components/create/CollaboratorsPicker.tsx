import { SelectionList } from '@/shared/components';
import { formatUserName } from '@/shared/lib';
import { useCandidates, type CandidateFilters } from '../../hooks/useCandidates';
import { teamEligibility } from '../../utils/teamEligibility';
import { StudentOption } from '../StudentOption';

const MAX_COLLABORATORS = 8;

type CollaboratorsPickerProps = {
  filters: CandidateFilters;
  selectedIds: number[];
  onSelectedChange: (ids: number[]) => void;
  error?: string;
};

/** Same list with checkboxes as "Agregar alumnos" in the project's team. */
export const CollaboratorsPicker = ({
  filters,
  selectedIds,
  onSelectedChange,
  error,
}: CollaboratorsPickerProps) => {
  const candidates = useCandidates(filters);
  const message = error ?? candidates.error;

  return (
    <div className="space-y-3">
      <div>
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-sm font-medium text-foreground">
            Colaboradores (opcional)
          </h3>
          <p
            aria-live="polite"
            className="shrink-0 text-xs font-medium text-primary tabular-nums"
          >
            {selectedIds.length} de {MAX_COLLABORATORS} seleccionados
          </p>
        </div>
        <p className="text-xs text-muted-foreground">
          {teamEligibility({
            openTeam: filters.openTeam,
            hasPeriod: Boolean(filters.periodId),
            careers: 'la misma carrera',
          })}
          .
        </p>
      </div>
      {/* Own scroll: loading more must not push the buttons away. */}
      <div className="-m-1 max-h-96 overflow-y-auto p-1">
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
          emptyText="No hay alumnos disponibles con esa búsqueda."
          selectedIds={selectedIds}
          onSelectedChange={onSelectedChange}
          multiple
          max={MAX_COLLABORATORS}
          name="member_ids[]"
        />
      </div>
      {message ? (
        <p role="alert" className="text-[0.8rem] font-medium text-destructive">
          {message}
        </p>
      ) : null}
    </div>
  );
};
