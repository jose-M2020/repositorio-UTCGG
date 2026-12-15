import { Link } from '@inertiajs/react';
import { show } from '@/actions/App/Http/Controllers/UserController';
import { createDataTableColumnHelper } from '@/shared/components/dataTable';
import { USER_TYPE, type UserType } from '@/shared/types';
import { AcademicStatusBadge } from '../components/list/AcademicStatusBadge';
import { UserRowActions } from '../components/list/UserRowActions';
import { UserStatusBadge } from '../components/list/UserStatusBadge';
import type {
  CareerFormPolicy,
  CareerOption,
  RoleOption,
  RolePermissionPreview,
  UserListItem,
  UsersTypeSegment,
  UserTypeOption,
} from '../types';
import { formatUserName } from '../utils/formatUserName';

const USERS_DATE_FILTER_PRESETS = [
  { value: 'today', label: 'Hoy' },
  { value: 'week', label: 'Esta Semana' },
  { value: 'month', label: 'Este mes' },
  { value: 'year', label: 'Este año' },
] as const;

const USER_TYPE_COLUMN_LABELS: Record<UserType, string> = {
  [USER_TYPE.ACADEMIC]: 'Académico',
  [USER_TYPE.WORKFORCE]: 'Laboral',
  [USER_TYPE.STAFF]: 'Personal',
};

type CreateUsersColumnsOptions = {
  segment: UsersTypeSegment;
  roles: RoleOption[];
  assignableRoles: RoleOption[];
  rolePermissions: Record<string, RolePermissionPreview[]>;
  careersOptions: Record<string, string>;
  careerOptions: CareerOption[];
  canFilterCareer: boolean;
  careerPolicy: CareerFormPolicy;
  userTypes?: UserTypeOption[];
};

const columnHelper = createDataTableColumnHelper<UserListItem>();

export const createUsersColumns = ({
  segment,
  roles,
  assignableRoles,
  rolePermissions,
  careersOptions,
  careerOptions,
  canFilterCareer,
  careerPolicy,
  userTypes = [],
}: CreateUsersColumnsOptions) => {
  const showCareer =
    segment === '' ||
    segment === USER_TYPE.ACADEMIC ||
    segment === USER_TYPE.WORKFORCE;
  const showUserType = segment === '';
  const showAcademicFields = segment === USER_TYPE.ACADEMIC;
  const showAdvisor = segment === USER_TYPE.WORKFORCE;
  const segmentRoles = userTypes.find((type) => type.value === segment)?.roles ?? [];
  // Show Rol when the segment allows more than one system role (or mixed "all").
  const showRole = segment === '' || segmentRoles.length > 1;
  const showCreatedAt = segment === '' || segment === USER_TYPE.STAFF;
  const roleFilterItems =
    segment === ''
      ? roles
      : roles.filter((role) =>
          segmentRoles.some((allowed) => allowed.value === role.value),
        );

  const typeLabelByValue = Object.fromEntries(
    userTypes.map((type) => [type.value, type.label]),
  ) as Partial<Record<UserType, string>>;

  return [
    columnHelper.accessor((row) => formatUserName(row), {
      id: 'name',
      header: 'Nombre',
      size: 220,
      minSize: 160,
      enableColumnFilter: true,
      cell: ({ row }) => {
        const fullName = formatUserName(row.original);
        return (
          <Link
            href={show.url(row.original.id)}
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            {fullName}
          </Link>
        );
      },
      meta: {
        filter: {
          search: {
            placeholder: 'Buscar nombre...',
            ariaLabel: 'Buscar por nombre',
            clearAriaLabel: 'Limpiar búsqueda de nombre',
          },
        },
      },
    }),
    columnHelper.accessor('email', {
      header: 'Correo',
      size: 220,
      minSize: 160,
      enableColumnFilter: true,
      meta: {
        filter: {
          search: {
            placeholder: 'Buscar correo...',
            ariaLabel: 'Buscar por correo',
            clearAriaLabel: 'Limpiar búsqueda de correo',
          },
        },
      },
    }),
    ...(showUserType
      ? [
          columnHelper.accessor('user_type', {
            id: 'user_type',
            header: 'Tipo',
            size: 110,
            minSize: 96,
            enableColumnFilter: false,
            cell: ({ getValue }) => {
              const value = getValue();
              if (!value) return '—';
              return (
                typeLabelByValue[value] ??
                USER_TYPE_COLUMN_LABELS[value] ??
                value
              );
            },
          }),
        ]
      : []),
    ...(showCareer
      ? [
          columnHelper.accessor('career', {
            header: 'Carrera',
            size: 160,
            minSize: 120,
            cell: ({ getValue }) => getValue() ?? '—',
            enableColumnFilter: canFilterCareer,
            meta: canFilterCareer
              ? {
                  filter: {
                    multiple: true,
                    items: Object.entries(careersOptions).map(
                      ([value, text]) => ({
                        text: `${value} · ${text}`,
                        value,
                      }),
                    ),
                  },
                }
              : undefined,
          }),
        ]
      : []),
    ...(showAcademicFields
      ? [
          columnHelper.accessor('academic_status', {
            id: 'academic_status',
            header: 'Estado académico',
            size: 140,
            minSize: 120,
            enableColumnFilter: true,
            cell: ({ getValue }) => (
              <AcademicStatusBadge status={getValue()} />
            ),
            meta: {
              filter: {
                multiple: true,
                items: [
                  { text: 'Activo', value: 'active' },
                  { text: 'Baja temporal', value: 'temporary_leave' },
                  { text: 'Baja definitiva', value: 'dropped' },
                  { text: 'Egresado', value: 'graduated' },
                  { text: 'Titulado', value: 'titled' },
                ],
              },
            },
          }),
          columnHelper.accessor('generation', {
            header: 'Generación',
            size: 120,
            minSize: 100,
            enableColumnFilter: false,
            cell: ({ getValue }) => getValue() ?? '—',
          }),
          columnHelper.accessor('current_term', {
            header: 'Cuatrimestre',
            size: 110,
            minSize: 96,
            enableColumnFilter: false,
            cell: ({ getValue }) => {
              const value = getValue();
              return value == null ? '—' : String(value);
            },
          }),
        ]
      : []),
    ...(showAdvisor
      ? [
          columnHelper.accessor('can_be_advisor', {
            id: 'can_be_advisor',
            header: 'Asesor',
            size: 100,
            minSize: 88,
            enableColumnFilter: false,
            cell: ({ getValue }) => {
              const value = getValue();
              if (value == null) return '—';
              return value ? 'Sí' : 'No';
            },
          }),
        ]
      : []),
    ...(showRole
      ? [
          columnHelper.accessor(
            (row) =>
              row.roles.map((role) => role.label || role.name).join(', '),
            {
              id: 'role',
              header: 'Rol',
              size: 120,
              minSize: 96,
              cell: ({ getValue }) => getValue() || '—',
              enableColumnFilter: true,
              meta: {
                filter: {
                  multiple: true,
                  items: roleFilterItems.map((role) => ({
                    text: role.label,
                    value: role.value,
                  })),
                },
              },
            },
          ),
        ]
      : []),
    columnHelper.accessor('status', {
      header: 'Estado',
      size: 120,
      minSize: 104,
      cell: ({ getValue }) => <UserStatusBadge status={getValue()} />,
      enableColumnFilter: true,
      meta: {
        filter: {
          multiple: true,
          items: [
            { text: 'Activo', value: 'active' },
            { text: 'Pendiente', value: 'pending_activation' },
            { text: 'Inactivo', value: 'inactive' },
          ],
        },
      },
    }),
    ...(showCreatedAt
      ? [
          columnHelper.accessor('created_at', {
            header: 'Fecha',
            size: 120,
            minSize: 104,
            cell: ({ getValue }) => {
              const value = getValue();
              if (!value) return '—';
              const date = new Date(value);
              if (Number.isNaN(date.getTime())) return value;
              return date.toLocaleDateString('es-MX');
            },
            enableColumnFilter: true,
            meta: {
              filter: {
                mode: 'date',
                date: {
                  presets: USERS_DATE_FILTER_PRESETS,
                  modes: ['range'],
                  disabledDates: {
                    future: true,
                  },
                },
              },
            },
          }),
        ]
      : []),
    columnHelper.display({
      id: 'actions',
      header: '',
      size: 56,
      minSize: 56,
      maxSize: 56,
      meta: {
        headerClassName: 'text-right',
        cellClassName: 'max-w-none overflow-visible text-right',
      },
      cell: ({ row }) => (
        <UserRowActions
          user={row.original}
          roles={assignableRoles}
          rolePermissions={rolePermissions}
          careers={careerOptions}
          careerPolicy={careerPolicy}
          userTypes={userTypes}
        />
      ),
    }),
  ];
};
