import { usePage } from '@inertiajs/react';
import { AUTH_ABILITIES } from '@/features/auth';
import { Button } from '@/shared/components/ui';
import { visitUsersIndex } from '../api/visitUsersIndex';
import { UserFormDialog } from '../components/form/UserFormDialog';
import { UsersTable } from '../components/list/UsersTable';
import { UsersTypeTabs } from '../components/list/UsersTypeTabs';
import type {
  CareerFormPolicy,
  CareerOption,
  PaginatedUsers,
  RoleOption,
  RolePermissionPreview,
  UsersFilters,
  UsersTypeSegment,
  UserTypeOption,
} from '../types';

type UsersIndexContainerProps = {
  users: PaginatedUsers;
  filters: UsersFilters;
  roles: RoleOption[];
  assignableRoles: RoleOption[];
  rolePermissions: Record<string, RolePermissionPreview[]>;
  careers: Record<string, string>;
  careerOptions: CareerOption[];
  careerPolicy: CareerFormPolicy;
  userTypes?: UserTypeOption[];
};

export const UsersIndexContainer = ({
  users,
  filters,
  roles,
  assignableRoles,
  rolePermissions,
  careers,
  careerOptions,
  careerPolicy,
  userTypes = [],
}: UsersIndexContainerProps) => {
  const { auth, flash } = usePage().props;
  const canCreate = auth.abilities[AUTH_ABILITIES.USERS_CREATE];

  const handleTypeSegmentChange = (userType: UsersTypeSegment) => {
    visitUsersIndex({
      name: filters.name,
      email: filters.email,
      career: filters.career,
      role: userType === 'academic' ? [] : filters.role,
      status: filters.status,
      user_type: userType,
      academic_status:
        userType === 'academic' ? filters.academic_status : [],
      date: filters.date,
      date_range: filters.date_range,
      page: 1,
    });
  };

  return (
    <main className="page-container space-y-6 py-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-primary">Usuarios</h1>
          <p className="text-sm text-muted-foreground">
            Usuarios totales: <b>{users.total}</b>
          </p>
        </div>
        {canCreate ? (
          <UserFormDialog
            mode="create"
            roles={assignableRoles}
            careers={careerOptions}
            careerPolicy={careerPolicy}
            userTypes={userTypes}
            trigger={<Button type="button" />}
            triggerContent="Nuevo"
          />
        ) : null}
      </header>

      {flash.status ? (
        <p className="rounded-lg border border-primary/20 bg-accent px-3 py-2 text-sm text-accent-foreground">
          {flash.status}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <UsersTypeTabs
          value={filters.user_type ?? ''}
          userTypes={userTypes}
          onValueChange={handleTypeSegmentChange}
        />
        {!careerPolicy.can_select_career && careerPolicy.locked_career_label ? (
          <p className="text-sm text-muted-foreground">
            Carrera:{' '}
            <span className="font-medium text-foreground">
              {careerPolicy.locked_career_label}
            </span>
          </p>
        ) : null}
      </div>

      <UsersTable
        users={users}
        filters={filters}
        roles={roles}
        assignableRoles={assignableRoles}
        rolePermissions={rolePermissions}
        careersOptions={careers}
        careerOptions={careerOptions}
        careerPolicy={careerPolicy}
        userTypes={userTypes}
      />
    </main>
  );
};
