export function hasPermission(
  user: TUser | null | undefined,
  propertyId: string | null | undefined,
  module: string,
  subModule: string,
  action: TPermissionType
): boolean {
  if (!user || !propertyId) return false;

  return (
    user.propertyPermissions?.[propertyId]?.[module]?.[subModule]?.includes(action) ??
    false
  );
}
