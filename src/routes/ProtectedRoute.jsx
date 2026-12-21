import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/useAuth.js";
import { getRoleDashboardPath } from "../utils/roleRoutes.js";

export default function ProtectedRoute({ allowedRoles, allowDemo = false }) {
  const { status, error, retry, apiConfigured, isDemoSession, user } = useAuth();
  const location = useLocation();

  if (status === "loading") return <div className="route-state" role="status">Checking your session…</div>;
  if (status === "error") {
    return (
      <main className="route-state route-state--error" role="alert">
        <h1>We couldn’t verify your session.</h1>
        <p>{error.message}</p>
        <button type="button" className="app-button app-button--outline" onClick={retry}>Try again</button>
      </main>
    );
  }
  if (status !== "authenticated") {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  const roleHome = getRoleDashboardPath(user, apiConfigured);
  if (isDemoSession && !allowDemo) return <Navigate to={roleHome} replace />;
  if (!apiConfigured && !isDemoSession) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={roleHome} replace />;
  }
  return <Outlet />;
}
