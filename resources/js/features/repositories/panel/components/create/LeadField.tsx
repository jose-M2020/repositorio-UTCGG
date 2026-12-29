import { SearchSelectField } from '@/shared/components/form';
import { formatUserName } from '@/shared/lib';
import { useCandidates, type CandidateFilters } from '../../hooks/useCandidates';
import type { RepositoryCandidate } from '../../types/api';
import { StudentOption } from '../StudentOption';

type LeadFieldProps = {
  filters: CandidateFilters;
  value: RepositoryCandidate | null;
  onValueChange: (lead: RepositoryCandidate | null) => void;
  error?: string;
};

const FIELD_ID = 'lead_user_id';

export const LeadField = ({
  filters,
  value,
  onValueChange,
  error,
}: LeadFieldProps) => {
  const candidates = useCandidates(filters);

  return (
    <div>
      <SearchSelectField
        id={FIELD_ID}
        label="Alumno titular"
        hint="De este alumno se toman la carrera, el nivel y la generación."
        required
        error={error}
        value={value}
        onValueChange={onValueChange}
        items={candidates.items}
        onSearchChange={candidates.search}
        searchError={candidates.error}
        loading={candidates.loading}
        hasMore={candidates.hasMore}
        onLoadMore={candidates.loadMore}
        placeholder="Selecciona un alumno"
        searchPlaceholder="Buscar por nombre o correo"
        emptyText={
          filters.periodId
            ? 'No hay alumnos inscritos sin proyecto en este periodo.'
            : 'No hay alumnos disponibles.'
        }
        noMatchesText="No hay alumnos con esa búsqueda."
        getItemKey={(student) => student.id}
        itemToStringLabel={formatUserName}
        renderItem={(student) => (
          <StudentOption
            name={formatUserName(student)}
            detail={student.career_name ?? student.email}
          />
        )}
      />
      {value ? <input type="hidden" name={FIELD_ID} value={value.id} /> : null}
    </div>
  );
};
