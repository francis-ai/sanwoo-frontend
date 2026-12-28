import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import AuthLayout from "../components/auth/AuthLayout.jsx";
import GoogleSignInButton from "../components/auth/GoogleSignInButton.jsx";
import AppIcon from "../components/ui/AppIcon.jsx";
import BrandLogo from "../components/ui/BrandLogo.jsx";
import { authApi } from "../api/authApi.js";
import { useAuth } from "../context/useAuth.js";
import { getRoleDashboardPath } from "../utils/roleRoutes.js";

export default function LoginPage() {
  const { login, loginWithGoogle, status, apiConfigured, demoModeEnabled, user } = useAuth();
  const navigate = useNavigate();
  const [credentials, setCredentials] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [unverifiedLogin, setUnverifiedLogin] = useState(false);
  const [resendingVerification, setResendingVerification] = useState(false);
  const [verificationMessage, setVerificationMessage] = useState("");

  useEffect(() => {
    document.title = "Sign in — Sanwoo";
  }, []);

  if (status === "loading") return <main className="route-state" role="status">Checking your account…</main>;
  if (status === "authenticated") return <Navigate to={getRoleDashboardPath(user, apiConfigured)} replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setUnverifiedLogin(false);
    setVerificationMessage("");
    setSubmitting(true);
    try {
      const account = await login(credentials);
      navigate(getRoleDashboardPath(account, apiConfigured), { replace: true });
    } catch (loginError) {
      setError(loginError.message);
      setUnverifiedLogin(loginError.status === 403);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResendVerification() {
    if (!credentials.email.trim()) {
      setError("Enter your email address above first.");
      return;
    }
    setError("");
    setResendingVerification(true);
    try {
      const result = await authApi.resendVerification(credentials.email.trim());
      setVerificationMessage(result.message);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setResendingVerification(false);
    }
  }

  async function handleGoogleCredential(credential) {
    setError("");
    setUnverifiedLogin(false);
    setVerificationMessage("");
    setGoogleSubmitting(true);
    try {
      const account = await loginWithGoogle(credential);
      navigate(getRoleDashboardPath(account, true), { replace: true });
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setGoogleSubmitting(false);
    }
  }

  return (
    <AuthLayout title={<>Make getting paid<br />feel simpler.</>} description="Keep the everyday details of your business moving, all in one thoughtful workspace.">
      <section className="login-card">
        <Link className="login-brand" to="/" aria-label="Sanwoo home"><BrandLogo className="login-brand__logo" alt="" /></Link>
        <p className="app-eyebrow">WELCOME BACK</p>
        <h1>Welcome back</h1>
        <p className="auth-form-copy">Sign in to continue to your Sanwoo workspace.</p>
        <form onSubmit={handleSubmit}>
          <label className="field-label">Email address<input required type="email" autoComplete="email" value={credentials.email} disabled={submitting} onChange={(event) => setCredentials((current) => ({ ...current, email: event.target.value }))} placeholder="you@business.com" /></label>
          <label className="field-label">Password
            <span className="password-field">
              <input required type={showPassword ? "text" : "password"} autoComplete="current-password" value={credentials.password} disabled={submitting} onChange={(event) => setCredentials((current) => ({ ...current, password: event.target.value }))} placeholder="Your password" />
              <button type="button" className="password-visibility" aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} onClick={() => setShowPassword((visible) => !visible)}><AppIcon name={showPassword ? "eyeOff" : "eye"} size={18} /></button>
            </span>
          </label>
          {apiConfigured && <Link className="auth-forgot-link" to="/forgot-password">Forgot password?</Link>}
          {error && <p className="form-error" role="alert">{error}</p>}
          <button type="submit" className="app-button app-button--primary login-submit" disabled={submitting || googleSubmitting}>{submitting ? "Signing in…" : "Sign in"}<AppIcon name="arrow" size={16} /></button>
        </form>
        {unverifiedLogin && (
          <div className="auth-verification-prompt">
            <p>Verify your email address before signing in.</p>
            <button type="button" className="auth-inline-button" onClick={handleResendVerification} disabled={resendingVerification}>
              {resendingVerification ? "Sending…" : "Resend verification email"}
            </button>
            {verificationMessage && <p className="auth-form-success" role="status">{verificationMessage}</p>}
          </div>
        )}
        {!apiConfigured && <p className="auth-preview-note">{demoModeEnabled ? "Preview sign-in · Use your configured sample account." : "Sign-in is unavailable until your account service is connected."}</p>}
        {apiConfigured && import.meta.env.VITE_GOOGLE_CLIENT_ID && (
          <>
            <div className="auth-divider"><span>or continue with</span></div>
            <GoogleSignInButton onCredential={handleGoogleCredential} onError={(googleError) => setError(googleError.message)} disabled={submitting || googleSubmitting} />
          </>
        )}
        <p className="login-workspace-link">New to Sanwoo? <Link to="/signup">Create an account</Link></p>
        <p className="login-workspace-link login-workspace-link--receipt">See a completed payment? <Link to="/receipt/INV-1047">View sample receipt</Link></p>
      </section>
    </AuthLayout>
  );
}
