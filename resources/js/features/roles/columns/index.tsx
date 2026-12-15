import { createDataTableColumnHelper } from '@/shared/components/dataTable';
import { RoleRowActions } from '../components/list/RoleRowActions';
import type {
  PermissionGroups,
  RoleListItem,
  RoleUserTypeOption,
} from '../types';

type CreateRolesColumnsOptions = {
  permissionGroups: PermissionGroups;
  userTypes: RoleUserTypeOption[];
};

const columnHelper = createDataTableColumnHelper<RoleListItem>();

export const createRolesColumns = ({
  permissionGroups,
  userTypes,
}: CreateRolesColumnsOptions) => [
  columnHelper.accessor('label', {
    header: 'Rol',
    size: 200,
    minSize: 140,
    cell: ({ row, getValue }) => (
      <div className="min-w-0">
        <p className="truncate font-medium">{getValue()}</p>
        <p className="truncate font-mono text-xs text-muted-foreground">
          {row.original.name}
        </p>
      </div>
    ),
  }),
  columnHelper.accessor('user_type', {
    header: 'Tipo',
    size: 120,
    minSize: 100,
    cell: ({ getValue }) => {
      const value = getValue();
      if (!value) return '—';
      return userTypes.find((type) => type.value === value)?.label ?? value;
    },
  }),
  columnHelper.accessor('users_count', {
    header: 'Usuarios',
    size: 110,
    minSize: 96,
    cell: ({ getValue }) => getValue(),
  }),
  columnHelper.accessor('permissions_count', {
    header: 'Permisos',
    size: 110,
    minSize: 96,
    cell: ({ getValue }) => getValue(),
  }),
  columnHelper.display({
    id: 'actions',
    header: '',
    size: 120,
    minSize: 120,
    maxSize: 120,
    meta: {
      headerClassName: 'text-right',
      cellClassName: 'max-w-none overflow-visible text-right',
    },
    cell: ({ row }) => (
      <RoleRowActions
        role={row.original}
        permissionGroups={permissionGroups}
        userTypes={userTypes}
      />
    ),
  }),
];
