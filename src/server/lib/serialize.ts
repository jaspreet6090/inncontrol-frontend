import type { Types } from "mongoose";
import type { UserDoc } from "../models";

type PermissionMap = Record<string, Record<string, Record<string, string[]>>>;
type StoredPermission = {
  propertyId: Types.ObjectId | string;
  permissions?: { resource?: string | null; modules?: { name?: string | null; actions?: string[] }[] }[];
};

/** DB array form -> the map the frontend reads: { [propertyId]: { [module]: { [subModule]: actions[] } } } */
export function permissionsToMap(list: StoredPermission[] = []): PermissionMap {
  const out: PermissionMap = {};
  for (const p of list) {
    const pid = String(p.propertyId);
    out[pid] ??= {};
    for (const perm of p.permissions ?? []) {
      if (!perm.resource) continue;
      out[pid][perm.resource] ??= {};
      for (const m of perm.modules ?? []) {
        if (m.name) out[pid][perm.resource][m.name] = [...(m.actions ?? [])];
      }
    }
  }
  return out;
}

/** The map the frontend sends for one property -> DB array entries. */
export function mapToPermissions(map: Record<string, Record<string, string[]>>) {
  return Object.entries(map ?? {}).map(([resource, subs]) => ({
    resource,
    modules: Object.entries(subs ?? {})
      .filter(([, actions]) => Array.isArray(actions))
      .map(([name, actions]) => ({ name, actions: actions.filter((a) => typeof a === "string") })),
  }));
}

/** Strips secrets and reshapes permissions. Safe to send to the client. */
export function serializeUser(user: Partial<UserDoc> & { _id: unknown }, extra: { propertyIds?: unknown[] } = {}) {
  const { password: _password, ...rest } = user as Record<string, unknown> & { password?: string };
  void _password;
  return {
    ...rest,
    _id: String(user._id),
    propertyIds: (extra.propertyIds ?? user.propertyIds ?? []).filter(Boolean).map(String),
    propertyPermissions: permissionsToMap((user.propertyPermissions ?? []) as StoredPermission[]),
  };
}
