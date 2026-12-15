import type { UserType } from '@/shared/types';
import type { RoleOption, UserTypeOption } from '../types';

export const rolesCompatibleWithType = (
  userType: UserType | '',
  userTypes: UserTypeOption[],
): RoleOption[] => {
  if (!userType) {
    return [];
  }

  return userTypes.find((type) => type.value === userType)?.roles ?? [];
};

/** Assignable roles intersected with roles compatible with the user_type. */
export const rolesForUserType = (
  roles: RoleOption[],
  userType: UserType | '',
  userTypes: UserTypeOption[],
): RoleOption[] => {
  if (!userType) {
    return roles;
  }

  const allowed = new Set(
    rolesCompatibleWithType(userType, userTypes).map((role) => role.value),
  );

  return roles.filter((role) => allowed.has(role.value));
};

/** Role picker only when the type has more than one assignable option. */
export const shouldShowRoleField = (roles: RoleOption[]): boolean => roles.length > 1;
