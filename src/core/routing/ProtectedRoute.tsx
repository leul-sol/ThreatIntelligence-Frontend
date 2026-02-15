import { Navigate, useLocation } from "react-router-dom";
import { authStore } from "@/core/auth/store";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  if (!authStore.isAuthenticated()) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return <>{children}</>;
}
