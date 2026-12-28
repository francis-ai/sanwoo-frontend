import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import AuthActionCard from "../components/auth/AuthActionCard.jsx";
import { authApi } from "../api/authApi.js";

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = "Choose a new password — Sanwoo";
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    if (!token) {
      setError("This reset link is incomplete. Request a new one.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }
    setSubmitting(true);
    try {
      const result = await authApi.resetPassword(token, password);
      setMessage(result.message);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthActionCard
      asideTitle={<>A fresh start<br />for your workspace.</>}
      asideDescription="Choose a new password to securely return to your Sanwoo account."
      eyebrow="ACCOUNT RECOVERY"
      title="Choose a new password"
      description="Use at least 8 characters. Your reset link can only be used once."
    >
      {message ? (
        <div className="auth-confirmation">
          <p className="auth-form-success" role="status">{message}</p>
          <p><Link to="/login">Continue to sign in</Link></p>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <label className="field-label">New password
            <input required type="password" autoComplete="new-password" minLength={8} maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} disabled={submitting} />
          </label>
          <label className="field-label">Confirm new password
            <input required type="password" autoComplete="new-password" minLength={8} maxLength={128} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} disabled={submitting} />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button type="submit" className="app-button app-button--primary login-submit" disabled={submitting}>
            {submitting ? "Updating…" : "Set new password"}
          </button>
        </form>
      )}
      {!message && <p className="login-workspace-link"><Link to="/forgot-password">Request another reset link</Link></p>}
    </AuthActionCard>
  );
}
