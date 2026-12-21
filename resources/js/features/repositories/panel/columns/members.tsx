import { destroy as destroyMember } from '@/actions/App/Http/Controllers/RepositoryMemberController';
import { ConfirmDeleteButton } from '@/shared/components/ConfirmDeleteButton';
import { createDataTableColumnHelper } from '@/shared/components/dataTable';
import { Avatar, AvatarFallback } from '@/shared/components/ui';
import { formatUserName } from '@/shared/lib';
import type { RepositoryMember } from '../../shared/types';
import { initialsFromName, presentText } from '../components/manage/format';

const columnHelper = createDataTableColumnHelper<RepositoryMember>();

export const createMembersColumns = (repositorySlug: string) => [
  columnHelper.display({
    id: 'member',
    header: 'Integrante',
    size: 280,
    cell: ({ row }) => {
      const name = formatUserName(row.original);

      return (
        <div className="flex min-w-0 items-center gap-3">
          <Avatar size="sm">
            <AvatarFallback>{initialsFromName(name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate font-medium text-foreground">{name}</p>
            <p className="truncate text-xs text-muted-foreground">
              {row.original.email}
            </p>
          </div>
        </div>
      );
    },
  }),
  columnHelper.accessor('career_name', {
    header: 'Carrera',
    size: 180,
    cell: ({ getValue }) => presentText(getValue()) ?? '—',
    meta: {
      headerClassName: 'hidden sm:table-cell',
      cellClassName: 'hidden text-muted-foreground sm:table-cell',
    },
  }),
  columnHelper.display({
    id: 'actions',
    header: () => <span className="sr-only">Acciones</span>,
    size: 96,
    cell: ({ row }) => (
      <div className="flex justify-end">
        <ConfirmDeleteButton
          form={destroyMember.form([repositorySlug, row.original.id])}
          itemLabel={formatUserName(row.original)}
          triggerLabel="Quitar"
          triggerSize="sm"
          triggerVariant="ghost"
        />
      </div>
    ),
  }),
];
