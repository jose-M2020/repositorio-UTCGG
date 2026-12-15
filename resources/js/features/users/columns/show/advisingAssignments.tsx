import { Link } from '@inertiajs/react';
import { show as showRepository } from '@/actions/App/Http/Controllers/RepositoryController';
import { createDataTableColumnHelper } from '@/shared/components/dataTable';
import type { AdvisingAssignmentRow } from '../../types/show';

const columnHelper = createDataTableColumnHelper<AdvisingAssignmentRow>();

export const createAdvisingAssignmentsColumns = () => [
  columnHelper.display({
    id: 'repository',
    header: 'Repositorio',
    size: 240,
    cell: ({ row }) => {
      const repository = row.original.repository;
      if (!repository) {
        return 'Repositorio';
      }

      return (
        <Link
          href={showRepository.url(repository.slug)}
          className="font-medium text-foreground hover:underline"
        >
          {repository.title}
        </Link>
      );
    },
  }),
  columnHelper.accessor('project_type', {
    header: 'Tipo',
    size: 140,
    cell: ({ getValue }) => getValue() ?? '—',
  }),
  columnHelper.display({
    id: 'period',
    header: 'Periodo',
    size: 120,
    cell: ({ row }) => row.original.period?.code ?? '—',
  }),
  columnHelper.accessor('role', {
    header: 'Rol',
    size: 120,
  }),
  columnHelper.display({
    id: 'released',
    header: 'Estado',
    size: 110,
    cell: ({ row }) => (row.original.released_at ? 'Liberado' : 'Activo'),
  }),
];
