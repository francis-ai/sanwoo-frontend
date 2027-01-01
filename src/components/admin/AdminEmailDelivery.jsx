import { useEffect, useState } from "react";
import { adminApi } from "../../api/adminApi.js";

export default function AdminEmailDelivery({ apiConfigured, isDemoSession }) {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(apiConfigured && !isDemoSession);
  const [testing, setTesting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!apiConfigured || isDemoSession) return undefined;
    let active = true;
    adminApi.emailStatus()
      .then((result) => {
        if (active) setStatus(result);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [apiConfigured, isDemoSession]);

  async function sendTest() {
    setTesting(true);
    setMessage("");
    setError("");
    try {
      const result = await adminApi.testEmail();
      setMessage(result.message);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setTesting(false);
    }
  }

  return (
    <section className="admin-email-delivery" aria-labelledby="admin-email-delivery-title">
      <div>
        <p className="admin-eyebrow">EMAIL DELIVERY</p>
        <h2 id="admin-email-delivery-title">SMTP connection</h2>
        <p>{isDemoSession || !apiConfigured
          ? "Connect the live admin API to test email delivery."
          : loading
            ? "Checking backend mail configuration…"
            : error && !status
              ? error
              : status?.configured
                ? "SMTP settings are present. Send a test message to verify authentication and delivery."
                : "SMTP is not configured. Set SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASSWORD, SMTP_FROM, and SUPPORT_EMAIL in the backend host, then restart or redeploy."}</p>
        {message && <p className="admin-email-delivery__success" role="status">{message}</p>}
        {error && status && <p className="admin-email-delivery__error" role="alert">{error}</p>}
      </div>
      <button type="button" className="app-button app-button--outline" onClick={sendTest} disabled={!status?.configured || testing}>
        {testing ? "Sending test…" : "Send test email"}
      </button>
    </section>
  );
}
