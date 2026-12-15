import { Head } from '@inertiajs/react';
import {
  RolesIndexContainer,
  type PaginatedRoles,
  type PermissionGroups,
} from '@/features/roles';
import type { RoleUserTypeOption } from '@/features/roles/types';

type RolesIndexPageProps = {
  roles: PaginatedRoles;
  permissionGroups: PermissionGroups;
  userTypes: RoleUserTypeOption[];
};

const RolesIndexPage = ({
  roles,
  permissionGroups,
  userTypes,
}: RolesIndexPageProps) => {
  return (
    <>
      <Head title="Roles" />
      <RolesIndexContainer
        roles={roles}
        permissionGroups={permissionGroups}
        userTypes={userTypes}
      />
    </>
  );
};

export default RolesIndexPage;
