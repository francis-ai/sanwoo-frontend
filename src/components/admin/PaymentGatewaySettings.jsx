import { useEffect, useState } from "react";
import { adminApi } from "../../api/adminApi.js";
import { useAuth } from "../../context/useAuth.js";

const emptySettings = {
  activeProvider: "paystack",
  activeMode: "test",
  providers: {
    paystack: { test: false, live: false },
    flutterwave: { test: false, live: false },
  },
};

function isConfigured(settings, provider, mode) {
  const providerSettings = settings.providers?.[provider];
  return typeof providerSettings === "boolean"
    ? providerSettings && mode === (settings.activeMode || "test")
    : Boolean(providerSettings?.[mode]);
}

export default function PaymentGatewaySettings({ onSettingsChange }) {
  const { apiConfigured } = useAuth();
  const [settings, setSettings] = useState(emptySettings);
  const [secretKey, setSecretKey] = useState("");
  const [webhookSecret, setWebhookSecret] = useState("");
  const [confirmLive, setConfirmLive] = useState(false);
  const [loading, setLoading] = useState(apiConfigured);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const mode = settings.activeMode || "test";
  const providerName = settings.activeProvider === "paystack" ? "Paystack" : "Flutterwave";
  const hasCredentials = isConfigured(settings, settings.activeProvider, mode);

  useEffect(() => {
    if (!apiConfigured) return undefined;
    let active = true;
    adminApi.paymentSettings()
      .then((result) => {
        if (!active) return;
        const normalized = {
          ...emptySettings,
          ...result,
          activeProvider: result.activeProvider || "paystack",
          activeMode: result.activeMode || "test",
          providers: {
            ...emptySettings.providers,
            ...result.providers,
          },
        };
        setSettings(normalized);
        onSettingsChange?.(normalized);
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
        activeMode: mode,
        confirmLive,
        providers: {
          [settings.activeProvider]: { secretKey, webhookSecret },
        },
      });
      setSettings(saved);
      onSettingsChange?.(saved);
      setSecretKey("");
      setWebhookSecret("");
      setConfirmLive(false);
      setNotice(`${mode === "live" ? "Live" : "Test"} ${providerName} settings saved securely.`);
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  function changeSetting(key, value) {
    setSettings((current) => ({ ...current, [key]: value }));
    setSecretKey("");
    setWebhookSecret("");
    setConfirmLive(false);
    setError("");
    setNotice("");
  }

  return (
    <section className={`admin-gateway-panel ${mode === "live" ? "admin-gateway-panel--live" : ""}`}>
      <div className="admin-section-heading">
        <div><p className="admin-eyebrow">PAYMENT SETUP</p><h2>Payment gateway</h2></div>
        <span>{hasCredentials ? `${mode === "live" ? "Live" : "Test"} configured` : "Not configured"}</span>
      </div>
      {!apiConfigured ? (
        <p className="admin-gateway-message">Connect this dashboard to the backend API to save provider settings. Gateway keys are stored encrypted on the server and never returned to the browser.</p>
      ) : loading ? (
        <p className="admin-gateway-message" role="status">Loading gateway settings…</p>
      ) : (
        <form className="admin-gateway-form" onSubmit={handleSubmit}>
          <label className="admin-gateway-field">Active provider
            <select value={settings.activeProvider} onChange={(event) => changeSetting("activeProvider", event.target.value)} disabled={saving}>
              <option value="paystack">Paystack</option>
              <option value="flutterwave">Flutterwave</option>
            </select>
          </label>
          <label className="admin-gateway-field">Payment environment
            <select value={mode} onChange={(event) => changeSetting("activeMode", event.target.value)} disabled={saving}>
              <option value="test">Test / sandbox</option>
              <option value="live">Live / real payments</option>
            </select>
          </label>
          <p className="admin-gateway-current">
            {hasCredentials
              ? `${providerName} ${mode} credentials are saved. Leave the key blank to keep them.`
              : `No ${providerName} ${mode} credentials are saved yet.`}
          </p>
          <label className="admin-gateway-field">{mode === "live" ? "Live secret key" : "Test secret key"}
            <input type="password" autoComplete="new-password" value={secretKey} onChange={(event) => setSecretKey(event.target.value)} placeholder={settings.activeProvider === "paystack" ? (mode === "live" ? "sk_live_…" : "sk_test_…") : (mode === "live" ? "FLWSECK-…" : "FLWSECK_TEST-…")} disabled={saving} />
          </label>
          {settings.activeProvider === "flutterwave" && (
            <label className="admin-gateway-field">{mode === "live" ? "Live webhook secret hash" : "Test webhook secret hash"}
              <input type="password" autoComplete="new-password" value={webhookSecret} onChange={(event) => setWebhookSecret(event.target.value)} placeholder="Flutterwave webhook secret hash" disabled={saving} />
            </label>
          )}
          {mode === "live" && (
            <>
              <div className="admin-gateway-live-warning" role="alert">
                <strong>Live payments use real money.</strong>
                <span>Customers will be charged real funds. A confirmed charge automatically starts a real payout to the business’s verified bank account. Use live credentials only when you are ready for real transactions and have verified the payout setup.</span>
              </div>
              <label className="admin-gateway-confirm">
                <input type="checkbox" checked={confirmLive} onChange={(event) => setConfirmLive(event.target.checked)} disabled={saving} />
                <span>I understand that live mode processes real charges and may trigger real bank payouts.</span>
              </label>
            </>
          )}
          <p className="admin-gateway-message">
            Set the {providerName} {mode === "live" ? "live" : "sandbox"} webhook URL to your API origin plus <code>/webhooks/{settings.activeProvider}</code>. For local testing, use the HTTPS forwarding address from ngrok.
          </p>
          {error && <p className="form-error" role="alert">{error}</p>}
          {notice && <p className="admin-gateway-success" role="status">{notice}</p>}
          <button type="submit" className={`app-button app-button--primary ${mode === "live" ? "admin-gateway-live-button" : ""}`} disabled={saving || (mode === "live" && !confirmLive)}>
            {saving ? "Saving…" : mode === "live" ? "Save and enable live payments" : "Save test settings"}
          </button>
        </form>
      )}
      <p className="admin-gateway-warning">
        Test and live credentials are stored separately. After a successful charge, Sanwoo submits a transfer from the provider balance to the business’s verified bank account. Transfers require sufficient provider balance and may be delayed or rejected by the provider.
      </p>
    </section>
  );
}
