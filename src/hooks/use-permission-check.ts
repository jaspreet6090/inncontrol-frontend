import { usePropertyIdStore } from "@/hooks/use-propertyId";
import { useGetCurrentUser } from "./use-get-current-user";
import { hasPermission } from "@/helpers/has-permission";

export function usePermission() {
  const { data: user } = useGetCurrentUser();
  const propertyId = usePropertyIdStore((s) => s.propertyId);

  function can(module: string, subModule: string, action: TPermissionType) {
    return hasPermission(user, propertyId, module, subModule, action);
  }

  return { can };
}

/**
 * 
 * const { can } = usePermission();

{can("tenant", "create", "read") && (
  <Button>Add Tenant</Button>
)}
 */
