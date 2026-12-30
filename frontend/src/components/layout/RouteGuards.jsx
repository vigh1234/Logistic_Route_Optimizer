import { Navigate, Outlet, useLocation } from "react-router-dom";
import { LiveProvider } from "../../context/LiveContext";
import { useAuth } from "../../context/AuthContext";
import { isAdmin } from "../../utils/permissions";
import { LoadError, Loading } from "../common/States";

export function RequireAuth() {
  const { token, loading, error, retry } = useAuth();
  const location = useLocation();
  if (!token) return <Navigate to="/login" replace state={{ from: location }} />;
  if (error) return <LoadError error={error} onRetry={retry} />;
  if (loading) return <Loading />;
  return <LiveProvider><Outlet /></LiveProvider>;
}

/** Login and sign-up send signed-in people to where they were going. */
export function GuestOnly() {
  const { user } = useAuth();
  const location = useLocation();
  return user ? <Navigate to={location.state?.from || "/app"} replace /> : <Outlet />;
}

export function RequireAdmin() {
  const { user } = useAuth();
  return isAdmin(user) ? <Outlet /> : <Navigate to="/app" replace />;
}
