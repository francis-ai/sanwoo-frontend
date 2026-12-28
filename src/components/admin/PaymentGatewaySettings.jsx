import { useEffect, useState } from "react";
import { adminApi } from "../../api/adminApi.js";
import { useAuth } from "../../context/useAuth.js";

const emptySettings = {
  activeProvider: "paystack",
  providers: { paystack: false, flutterwave: false },
};

export default function PaymentGatewaySettings({ onSettingsChange }) {
  const { apiConfigured } = useAuth();
  const [settings, setSettings] = useState(emptySettings);
  const [secretKey, setSecretKey] = useState("");
  const [webhookSecret, setWebhookSecret] = useState("");
  const [loading, setLoading] = useState(apiConfigured);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!apiConfigured) return undefined;
    let active = true;
    adminApi.paymentSettings()
      .then((result) => {
        if (!active) return;
        const normalized = result.activeProvider
          ? result
          : { ...emptySettings, providers: result.providers || emptySettings.providers };
        setSettings(normalized);
        onSettingsChange?.(result);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [apiConfigured, onSettingsChange]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    setSaving(true);
    try {
      const saved = await adminApi.savePaymentSettings({
        activeProvider: settings.activeProvider,
        providers: {
          [settings.activeProvider]: { secretKey, webhookSecret },
        },
      });
      setSettings(saved);
      onSettingsChange?.(saved);
      setSecretKey("");
      setWebhookSecret("");
      setNotice("Test gateway settings saved securely.");
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  const selectedProviderConfigured = settings.providers[settings.activeProvider];

  return (
    <section className="admin-gateway-panel">
      <div className="admin-section-heading">
        <div><p className="admin-eyebrow">PAYMENT SETUP</p><h2>Payment gateway</h2></div>
        <span>{selectedProviderConfigured ? "Configured" : "Not configured"}</span>
      </div>
      {!apiConfigured ? (
        <p className="admin-gateway-message">Connect this dashboard to the backend API to save provider settings. Test keys are stored encrypted on the server and never returned to the browser.</p>
      ) : loading ? (
        <p className="admin-gateway-message" role="status">Loading gateway settings…</p>
      ) : (
        <form className="admin-gateway-form" onSubmit={handleSubmit}>
          <label className="admin-gateway-field">Active provider
            <select value={settings.activeProvider} onChange={(event) => {
              setSettings((current) => ({ ...current, activeProvider: event.target.value }));
              setSecretKey("");
              setWebhookSecret("");
            }} disabled={saving}>
              <option value="paystack">Paystack</option>
              <option value="flutterwave">Flutterwave</option>
            </select>
          </label>
          <p className="admin-gateway-current">
            {settings.providers[settings.activeProvider]
              ? `${settings.activeProvider === "paystack" ? "Paystack" : "Flutterwave"} has saved test credentials. Leave the key blank to keep them.`
              : `No ${settings.activeProvider === "paystack" ? "Paystack" : "Flutterwave"} credentials saved yet.`}
          </p>
          <label className="admin-gateway-field">Test secret key
            <input type="password" autoComplete="new-password" value={secretKey} onChange={(event) => setSecretKey(event.target.value)} placeholder={settings.activeProvider === "paystack" ? "sk_test_…" : "FLWSECK_TEST-…"} disabled={saving} />
          </label>
          {settings.activeProvider === "flutterwave" && (
            <label className="admin-gateway-field">Webhook secret hash
              <input type="password" autoComplete="new-password" value={webhookSecret} onChange={(event) => setWebhookSecret(event.target.value)} placeholder="Flutterwave webhook secret hash" disabled={saving} />
            </label>
          )}
          <p className="admin-gateway-message">
            Set the {settings.activeProvider === "paystack" ? "Paystack" : "Flutterwave"} sandbox webhook URL to your API origin plus <code>/webhooks/{settings.activeProvider}</code>. For local testing, use the HTTPS forwarding address from ngrok.
          </p>
          {error && <p className="form-error" role="alert">{error}</p>}
          {notice && <p className="admin-gateway-success" role="status">{notice}</p>}
          <button type="submit" className="app-button app-button--primary" disabled={saving}>{saving ? "Saving…" : "Save gateway settings"}</button>
        </form>
      )}
      <p className="admin-gateway-warning">Test keys only. After a successful charge, the backend submits a transfer from the provider balance to the business’s verified bank account. Transfers require sufficient provider balance and may be delayed or rejected by the provider.</p>
    </section>
  );
}
