/** Mirror of UserRoles::slugFromLabel for live identifier preview. */
export const slugRoleName = (label: string): string => {
  const slug = label
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .replace(/_+/g, '_');

  return slug || 'role';
};
