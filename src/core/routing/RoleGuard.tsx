import { Navigate } from "react-router-dom";
import { authStore } from "@/core/auth/store";
import type { AppRole } from "@/config/roles";
import { hasRole } from "@/config/roles";

type RoleGuardProps = {
  allowedRoles: AppRole[];
  children: React.ReactNode;
};

/**
 * Renders children only if the current user has one of the allowed roles.
 * Otherwise redirects to dashboard (or unauthorized page).
 */
export function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
  const user = authStore.getUser();
  if (!authStore.isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  if (!hasRole(user, allowedRoles)) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}
