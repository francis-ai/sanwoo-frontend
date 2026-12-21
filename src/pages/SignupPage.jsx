import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth.js";
import { getRoleDashboardPath } from "../utils/roleRoutes.js";

export default function SignupPage() {
  const { signUp, status, apiConfigured, demoModeEnabled, user } = useAuth();
  const navigate = useNavigate();
  const [details, setDetails] = useState({ name: "", businessName: "", email: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = "Create your account — Sanwoo";
  }, []);

  if (status === "loading") return <main className="route-state" role="status">Checking your account…</main>;
  if (status === "authenticated") return <Navigate to={getRoleDashboardPath(user, apiConfigured)} replace />;

  const update = (key) => (event) => setDetails((current) => ({ ...current, [key]: event.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (details.password !== details.confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const account = await signUp({
        name: details.name.trim(),
        businessName: details.businessName.trim(),
        email: details.email.trim(),
        password: details.password,
      });
      navigate(getRoleDashboardPath(account, apiConfigured), { replace: true });
    } catch (signupError) {
      setError(signupError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="login-page signup-page">
      <section className="login-card signup-card">
        <Link className="login-brand" to="/"><img className="app-brand__mark" src="/sanwoo-mark.svg" alt="" />Sanwoo</Link>
        <p className="app-eyebrow">Business account</p>
        <h1>Let’s get your business set up.</h1>
        <p className="page-intro__copy">Create an account to start sending invoices and tracking payments.</p>
        {!apiConfigured && (
          <div className="api-config-notice signup-notice" role="status">
            <strong>{demoModeEnabled ? (import.meta.env.DEV ? "Development sign-up" : "Preview demo sign-up") : "Connect to continue"}</strong>
            <p>{demoModeEnabled ? "This creates a temporary local business account for testing. Your details are not sent or saved to a server." : "Account creation will be available when the Sanwoo API is connected."}</p>
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <label className="field-label">Your name<input required autoComplete="name" value={details.name} onChange={update("name")} placeholder="Full name" disabled={submitting} /></label>
          <label className="field-label">Business name<input required autoComplete="organization" value={details.businessName} onChange={update("businessName")} placeholder="Business or studio name" disabled={submitting} /></label>
          <label className="field-label">Email address<input required type="email" autoComplete="email" value={details.email} onChange={update("email")} placeholder="you@business.com" disabled={submitting} /></label>
          <label className="field-label">Password<input required type="password" autoComplete="new-password" minLength={8} value={details.password} onChange={update("password")} placeholder="At least 8 characters" disabled={submitting} /></label>
          <label className="field-label">Confirm password<input required type="password" autoComplete="new-password" minLength={8} value={details.confirmPassword} onChange={update("confirmPassword")} placeholder="Enter your password again" disabled={submitting} /></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button type="submit" className="app-button app-button--primary login-submit" disabled={submitting || (!apiConfigured && !demoModeEnabled)}>{submitting ? "Creating account…" : "Create business account"}</button>
        </form>
        <p className="login-workspace-link">Already have an account? <Link to="/login">Sign in</Link></p>
        <p className="signup-role-note">Business accounts are created as business owners. Admin access is provisioned separately.</p>
      </section>
    </main>
  );
}
