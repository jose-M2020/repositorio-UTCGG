import { DataTable } from '@/shared/components/dataTable';
import { Skeleton } from '@/shared/components/ui';
import {
  createParticipationsColumns,
  createRepositoriesColumns,
} from '../../../columns/show';
import type { ProjectsData } from '../../../types/show';

type ProjectsTabProps = {
  projects?: ProjectsData;
  loading?: boolean;
};

export const ProjectsTab = ({ projects, loading }: ProjectsTabProps) => {
  if (loading || !projects) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-40 w-full rounded-xl" />
        <Skeleton className="h-40 w-full rounded-xl" />
      </div>
    );
  }

  const participationsColumns = createParticipationsColumns();
  const repositoriesColumns = createRepositoriesColumns();

  return (
    <div className="space-y-6">
      <section className="space-y-3 rounded-xl border border-border bg-card p-6">
        <h2 className="text-base font-semibold">Inscripciones por temporada</h2>
        <DataTable
          columns={participationsColumns}
          data={projects.participations}
          emptyText="Sin inscripciones."
          pagination={false}
          tableOptions={{
            getRowId: (row) => String(row.id),
          }}
        />
      </section>

      <section className="space-y-3 rounded-xl border border-border bg-card p-6">
        <h2 className="text-base font-semibold">Repositorios</h2>
        <DataTable
          columns={repositoriesColumns}
          data={projects.repositories}
          emptyText="No se encontró ningún repositorio."
          pagination={false}
          tableOptions={{
            getRowId: (row) => String(row.id),
          }}
        />
      </section>
    </div>
  );
};
