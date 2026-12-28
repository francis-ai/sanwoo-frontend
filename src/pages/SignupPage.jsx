import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import AuthLayout from "../components/auth/AuthLayout.jsx";
import GoogleSignInButton from "../components/auth/GoogleSignInButton.jsx";
import AppIcon from "../components/ui/AppIcon.jsx";
import BrandLogo from "../components/ui/BrandLogo.jsx";
import { authApi } from "../api/authApi.js";
import { useAuth } from "../context/useAuth.js";
import { getRoleDashboardPath } from "../utils/roleRoutes.js";

export default function SignupPage() {
  const { signUp, loginWithGoogle, status, apiConfigured, demoModeEnabled, user } = useAuth();
  const navigate = useNavigate();
  const [details, setDetails] = useState({ name: "", businessName: "", email: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [verificationEmail, setVerificationEmail] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [allowResend, setAllowResend] = useState(false);
  const [resendingVerification, setResendingVerification] = useState(false);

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
      if (account?.message) {
        setVerificationEmail(details.email.trim());
        setSuccessMessage(account.message);
      } else {
        navigate(getRoleDashboardPath(account, apiConfigured), { replace: true });
      }
    } catch (signupError) {
      setError(signupError.message);
      setAllowResend([409, 503].includes(signupError.status));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResendVerification() {
    const email = verificationEmail || details.email.trim();
    if (!email) {
      setError("Enter your email address above first.");
      return;
    }
    setError("");
    setResendingVerification(true);
    try {
      const result = await authApi.resendVerification(email);
      setSuccessMessage(result.message);
      setVerificationEmail(email);
      setAllowResend(false);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setResendingVerification(false);
    }
  }

  async function handleGoogleCredential(credential) {
    setError("");
    setGoogleSubmitting(true);
    try {
      const account = await loginWithGoogle(credential);
      navigate(getRoleDashboardPath(account, true), { replace: true });
    } catch (signupError) {
      setError(signupError.message);
    } finally {
      setGoogleSubmitting(false);
    }
  }

  return (
    <AuthLayout title={<>Build your business.<br />We’ll help with the details.</>} description="Set up your workspace to create invoices, share payment links, and follow every payment.">
      <section className="login-card signup-card">
        <Link className="login-brand" to="/" aria-label="Sanwoo home"><BrandLogo className="login-brand__logo" alt="" /></Link>
        <p className="app-eyebrow">GET STARTED</p>
        <h1>Create your account</h1>
        <p className="auth-form-copy">A few details to get your business workspace ready.</p>
        {verificationEmail ? (
          <div className="auth-confirmation">
            <p className="auth-form-success" role="status">{successMessage}</p>
            <p>Open the verification link in your inbox to activate your account. Check your spam folder if it doesn’t arrive.</p>
            <button type="button" className="auth-inline-button" onClick={handleResendVerification} disabled={resendingVerification}>
              {resendingVerification ? "Sending…" : "Resend verification email"}
            </button>
            {error && <p className="form-error" role="alert">{error}</p>}
            <p className="login-workspace-link"><Link to="/login">Return to sign in</Link></p>
          </div>
        ) : (
        <form onSubmit={handleSubmit}>
          <label className="field-label">Your name<input required autoComplete="name" value={details.name} onChange={update("name")} placeholder="Full name" disabled={submitting} /></label>
          <label className="field-label">Business name<input required autoComplete="organization" value={details.businessName} onChange={update("businessName")} placeholder="Business or studio name" disabled={submitting} /></label>
          <label className="field-label">Email address<input required type="email" autoComplete="email" value={details.email} onChange={update("email")} placeholder="you@business.com" disabled={submitting} /></label>
          <label className="field-label">Password
            <span className="password-field">
              <input required type={showPassword ? "text" : "password"} autoComplete="new-password" minLength={8} maxLength={128} value={details.password} onChange={update("password")} placeholder="At least 8 characters" disabled={submitting} />
              <button type="button" className="password-visibility" aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} onClick={() => setShowPassword((visible) => !visible)}><AppIcon name={showPassword ? "eyeOff" : "eye"} size={18} /></button>
            </span>
          </label>
          <label className="field-label">Confirm password
            <span className="password-field">
              <input required type={showConfirmPassword ? "text" : "password"} autoComplete="new-password" minLength={8} maxLength={128} value={details.confirmPassword} onChange={update("confirmPassword")} placeholder="Enter your password again" disabled={submitting} />
              <button type="button" className="password-visibility" aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"} aria-pressed={showConfirmPassword} onClick={() => setShowConfirmPassword((visible) => !visible)}><AppIcon name={showConfirmPassword ? "eyeOff" : "eye"} size={18} /></button>
            </span>
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          {allowResend && (
            <button type="button" className="auth-inline-button" onClick={handleResendVerification} disabled={resendingVerification}>
              {resendingVerification ? "Sending…" : "Resend verification email"}
            </button>
          )}
          <button type="submit" className="app-button app-button--primary login-submit" disabled={submitting || googleSubmitting || (!apiConfigured && !demoModeEnabled)}>{submitting ? "Creating account…" : "Create account"}<AppIcon name="arrow" size={16} /></button>
        </form>
        )}
        {!apiConfigured && <p className="auth-preview-note">{demoModeEnabled ? "Preview sign-up · New accounts stay in this browser session." : "Account creation is unavailable until your account service is connected."}</p>}
        {!verificationEmail && apiConfigured && import.meta.env.VITE_GOOGLE_CLIENT_ID && (
          <>
            <div className="auth-divider"><span>or sign up with</span></div>
            <GoogleSignInButton label="signup_with" onCredential={handleGoogleCredential} onError={(googleError) => setError(googleError.message)} disabled={submitting || googleSubmitting} />
          </>
        )}
        <p className="login-workspace-link">Already have an account? <Link to="/login">Sign in</Link></p>
        <p className="signup-role-note">Business accounts are created as business owners. Admin access is provisioned separately.</p>
      </section>
    </AuthLayout>
  );
}
