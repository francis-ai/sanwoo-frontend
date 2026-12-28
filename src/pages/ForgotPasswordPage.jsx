import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AuthActionCard from "../components/auth/AuthActionCard.jsx";
import { authApi } from "../api/authApi.js";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = "Reset your password — Sanwoo";
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setSubmitting(true);
    try {
      const result = await authApi.requestPasswordReset(email.trim());
      setMessage(result.message);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthActionCard
      asideTitle={<>Back to business,<br />without the lockout.</>}
      asideDescription="We’ll send a secure link so you can choose a new password and get back to your workspace."
      eyebrow="ACCOUNT RECOVERY"
      title="Forgot password?"
      description="Enter the email address linked to your Sanwoo account."
    >
      <form onSubmit={handleSubmit}>
        <label className="field-label">Email address
          <input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@business.com" disabled={submitting} />
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        {message && <p className="auth-form-success" role="status">{message}</p>}
        <button type="submit" className="app-button app-button--primary login-submit" disabled={submitting}>
          {submitting ? "Sending…" : "Send reset link"}
        </button>
      </form>
      <p className="login-workspace-link"><Link to="/login">Back to sign in</Link></p>
    </AuthActionCard>
  );
}
