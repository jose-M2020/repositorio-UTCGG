import { SelectionList } from '@/shared/components';
import { useUserSearch } from '@/shared/hooks/use-user-search';
import { formatUserName } from '@/shared/lib';
import { StudentOption } from '../../../StudentOption';

export const MAX_MEMBERS_PER_BATCH = 8;

type StudentPickerProps = {
  repositorySlug: string;
  selectedIds: number[];
  onSelectedChange: (ids: number[]) => void;
};

export const StudentPicker = ({
  repositorySlug,
  selectedIds,
  onSelectedChange,
}: StudentPickerProps) => {
  const students = useUserSearch({ role: 'student', repositorySlug });

  return (
    <>
      <SelectionList
        label="Alumnos disponibles"
        items={students.items}
        getId={(student) => student.id}
        renderItem={(student) => (
          <StudentOption name={formatUserName(student)} detail={student.email} />
        )}
        searchPlaceholder="Buscar por nombre o correo"
        onSearchChange={students.search}
        loading={students.loading}
        hasMore={students.hasMore}
        onLoadMore={students.loadMore}
        emptyText="No hay alumnos disponibles con esa búsqueda."
        selectedIds={selectedIds}
        onSelectedChange={onSelectedChange}
        multiple
        max={MAX_MEMBERS_PER_BATCH}
        name="user_ids[]"
      />
      {students.error ? (
        <p role="alert" className="text-sm text-destructive">
          {students.error}
        </p>
      ) : null}
    </>
  );
};
