import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import AuthActionCard from "../components/auth/AuthActionCard.jsx";
import { authApi } from "../api/authApi.js";

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const [email, setEmail] = useState("");
  const [verified, setVerified] = useState(false);
  const [resendMessage, setResendMessage] = useState("");
  const [error, setError] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    document.title = "Verify your email — Sanwoo";
  }, []);

  async function handleVerify() {
    setError("");
    setVerifying(true);
    try {
      await authApi.verifyEmail(token);
      setVerified(true);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setVerifying(false);
    }
  }

  async function handleResend(event) {
    event.preventDefault();
    setError("");
    setResendMessage("");
    setResending(true);
    try {
      const result = await authApi.resendVerification(email.trim());
      setResendMessage(result.message);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setResending(false);
    }
  }

  return (
    <AuthActionCard
      asideTitle={<>One last step<br />to get started.</>}
      asideDescription="Confirm your email address to activate your Sanwoo business workspace."
      eyebrow="EMAIL VERIFICATION"
      title={verified ? "Email verified" : "Verify your email"}
      description={verified
        ? "Your account is ready. Sign in to continue."
        : "Use the secure link sent to your inbox to complete account setup."}
    >
      {verified ? (
        <div className="auth-confirmation">
          <p className="auth-form-success" role="status">Your email is verified. A welcome message is on its way.</p>
          <p className="login-workspace-link"><Link to="/login">Continue to sign in</Link></p>
        </div>
      ) : (
        <>
          {token && <button type="button" className="app-button app-button--primary login-submit" onClick={handleVerify} disabled={verifying}>
            {verifying ? "Verifying…" : "Verify email address"}
          </button>}
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="auth-resend-form">
            <p>Need another verification email?</p>
            <form onSubmit={handleResend}>
              <label className="field-label">Email address
                <input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@business.com" disabled={resending} />
              </label>
              {resendMessage && <p className="auth-form-success" role="status">{resendMessage}</p>}
              <button type="submit" className="auth-inline-button" disabled={resending}>
                {resending ? "Sending…" : "Resend verification email"}
              </button>
            </form>
          </div>
          <p className="login-workspace-link"><Link to="/login">Back to sign in</Link></p>
        </>
      )}
    </AuthActionCard>
  );
}
