import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth.js";
import { getRoleDashboardPath } from "../utils/roleRoutes.js";

export default function LoginPage() {
  const { login, status, apiConfigured, demoModeEnabled, user } = useAuth();
  const navigate = useNavigate();
  const [credentials, setCredentials] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = "Sign in — Sanwoo";
  }, []);

  if (status === "loading") return <main className="route-state" role="status">Checking your account…</main>;
  if (status === "authenticated") return <Navigate to={getRoleDashboardPath(user, apiConfigured)} replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const account = await login(credentials);
      navigate(getRoleDashboardPath(account, apiConfigured), { replace: true });
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <Link className="login-brand" to="/"><img className="app-brand__mark" src="/sanwoo-mark.svg" alt="" />Sanwoo</Link>
        <p className="app-eyebrow">Your business, in good hands</p>
        <h1>Welcome back</h1>
        <p className="page-intro__copy">Sign in to continue to your Sanwoo workspace.</p>
        {!apiConfigured && (
          <div className="api-config-notice" role="status">
            <strong>{demoModeEnabled ? (import.meta.env.DEV ? "Development sign-in" : "Preview demo sign-in") : "Sign-in is unavailable"}</strong>
            <p>{demoModeEnabled
              ? (import.meta.env.DEV
                ? "Use a role account from frontend/.env.example. Copy it to .env and restart the app to load the demo credentials."
                : "Use the demo account configured for this preview. Sessions and changes are temporary; no real authentication or payments are connected.")
              : "Connect the backend to sign in to a real account."}</p>
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <label className="field-label">Email address<input required type="email" autoComplete="email" value={credentials.email} disabled={submitting} onChange={(event) => setCredentials((current) => ({ ...current, email: event.target.value }))} placeholder="you@business.com" /></label>
          <label className="field-label">Password<input required type="password" autoComplete="current-password" value={credentials.password} disabled={submitting} onChange={(event) => setCredentials((current) => ({ ...current, password: event.target.value }))} placeholder="Your password" /></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button type="submit" className="app-button app-button--primary login-submit" disabled={submitting}>{submitting ? "Signing in…" : "Sign in"}</button>
        </form>
        <p className="login-workspace-link">New to Sanwoo? <Link to="/signup">Create an account</Link></p>
        <p className="login-workspace-link login-workspace-link--receipt">See a completed payment? <Link to="/receipt/INV-1047">View sample receipt</Link></p>
      </section>
    </main>
  );
}
