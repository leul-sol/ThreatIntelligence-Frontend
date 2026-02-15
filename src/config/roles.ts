/**
 * Role-based access: which roles can access which routes/features.
 * Roles from API: viewer | analyst | admin | super_admin
 */

import type { ApiUser } from "@/types/api/project1";

export type AppRole = ApiUser["role"];

/** Roles that can access User management (list/create/edit users) */
export const ROLES_USER_MANAGEMENT: AppRole[] = ["admin", "super_admin"];

/** Roles that can delete users (API: super_admin only) */
export const ROLES_USER_DELETE: AppRole[] = ["super_admin"];

/** Roles that can access Settings (all authenticated users can; restrict here if needed) */
export const ROLES_SETTINGS: AppRole[] = [
  "viewer",
  "analyst",
  "admin",
  "super_admin",
];

export function hasRole(
  user: ApiUser | null,
  allowedRoles: AppRole[]
): boolean {
  if (!user) return false;
  return allowedRoles.includes(user.role);
}

export function canAccessUserManagement(user: ApiUser | null): boolean {
  return hasRole(user, ROLES_USER_MANAGEMENT);
}

export function canDeleteUser(user: ApiUser | null): boolean {
  return hasRole(user, ROLES_USER_DELETE);
}

export function canAccessSettings(user: ApiUser | null): boolean {
  return hasRole(user, ROLES_SETTINGS);
}

export function roleLabel(role: AppRole): string {
  const labels: Record<AppRole, string> = {
    viewer: "Viewer",
    analyst: "Analyst",
    admin: "Admin",
    super_admin: "Super Admin",
  };
  return labels[role] ?? role;
}
