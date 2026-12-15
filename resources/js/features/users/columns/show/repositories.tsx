import { Link } from '@inertiajs/react';
import { show as showRepository } from '@/actions/App/Http/Controllers/RepositoryController';
import { createDataTableColumnHelper } from '@/shared/components/dataTable';
import { Badge } from '@/shared/components/ui';
import type { RepositoryIndexRow } from '../../types/show';

const columnHelper = createDataTableColumnHelper<RepositoryIndexRow>();

export const createRepositoriesColumns = () => [
  columnHelper.accessor('title', {
    header: 'Título',
    size: 240,
    cell: ({ row, getValue }) => (
      <Link
        href={showRepository.url(row.original.slug)}
        className="font-medium text-foreground hover:underline"
      >
        {getValue()}
      </Link>
    ),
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
  columnHelper.accessor('primary_advisor', {
    header: 'Asesor',
    size: 180,
    cell: ({ getValue }) => getValue() ?? '—',
  }),
  columnHelper.accessor('is_public', {
    header: 'Visibilidad',
    size: 110,
    cell: ({ getValue }) => (
      <Badge variant="outline">{getValue() ? 'Público' : 'Privado'}</Badge>
    ),
  }),
];
