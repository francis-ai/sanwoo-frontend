import { useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { useWorkspaceData } from "../context/useWorkspaceData.js";
import AppIcon from "../components/ui/AppIcon.jsx";
import PageIntro from "../components/ui/PageIntro.jsx";
import Panel from "../components/ui/Panel.jsx";

function readLogo(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("Could not read the selected logo."));
        return;
      }
      resolve(reader.result);
    };
    reader.onerror = () => reject(new Error("Could not read the selected logo."));
    reader.readAsDataURL(file);
  });
}

export default function SettingsPage() {
  const { localData } = useOutletContext();
  const { businessSettings, updateBusinessSettings } = useWorkspaceData();
  const [form, setForm] = useState(businessSettings);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const fileInput = useRef(null);

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleLogoChange(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError("");

    if (!["image/png", "image/jpeg"].includes(file.type)) {
      setError("Choose a PNG or JPG image.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError("The logo must be 2 MB or smaller.");
      return;
    }

    try {
      update("logoDataUrl", await readLogo(file));
    } catch (readError) {
      setError(readError.message);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      const saved = await updateBusinessSettings(form);
      setForm(saved);
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageIntro title="Business settings" copy="Customise your brand and the defaults used on new invoices." />
      <form className="settings-grid" onSubmit={handleSubmit}>
        <Panel title="Brand identity" className="profile-panel settings-panel">
          <p className="panel-copy">Personalise the invoices you send to customers.</p>
          <div className="settings-logo">
            {form.logoDataUrl
              ? <img src={form.logoDataUrl} alt="Business logo preview" />
              : <span className="settings-logo__placeholder">{form.brandColor.slice(1, 3).toUpperCase()}</span>}
            <div className="settings-logo__actions">
              <strong>Business logo</strong>
              <small>PNG or JPG · Maximum 2 MB</small>
              <div>
                <button type="button" className="app-button app-button--outline" onClick={() => fileInput.current?.click()} disabled={saving}>Choose image</button>
                {form.logoDataUrl && <button type="button" className="text-button" onClick={() => update("logoDataUrl", null)} disabled={saving}>Remove</button>}
              </div>
            </div>
            <input ref={fileInput} className="visually-hidden" type="file" accept="image/png,image/jpeg" onChange={handleLogoChange} aria-label="Upload business logo" />
          </div>
          <label className="field-label settings-color-field">Brand colour
            <span className="settings-color-control">
              <input aria-label="Brand colour" type="color" value={form.brandColor} onChange={(event) => update("brandColor", event.target.value)} disabled={saving} />
              <strong>{form.brandColor.toUpperCase()}</strong>
            </span>
          </label>
          <div className="settings-brand-preview" style={{ "--settings-brand-color": form.brandColor }}>
            <span>Invoice preview</span>
            <strong>Sanwoo · Your business</strong>
            <small>Brand colour preview</small>
          </div>
        </Panel>
        <Panel title="Invoice defaults" className="profile-panel settings-panel">
          <p className="panel-copy">Applied automatically when you create a new invoice.</p>
          <div className="profile-info-row"><span>Currency</span><strong>NGN · ₦</strong></div>
          <label className="field-label">Default payment window
            <select value={form.defaultDueDays} onChange={(event) => update("defaultDueDays", Number(event.target.value))} disabled={saving}>
              <option value={7}>7 days</option>
              <option value={14}>14 days</option>
              <option value={30}>30 days</option>
            </select>
          </label>
          <label className="field-label">Payment link expiry
            <select value={form.paymentLinkExpiryHours} onChange={(event) => update("paymentLinkExpiryHours", Number(event.target.value))} disabled={saving}>
              <option value={1}>1 hour</option>
              <option value={2}>2 hours</option>
              <option value={4}>4 hours</option>
              <option value={24}>24 hours</option>
            </select>
          </label>
          <p className="settings-note">Currency is fixed to Nigerian naira for this workspace.</p>
        </Panel>
        {error && <p className="form-error settings-error" role="alert">{error}</p>}
        {localData && <p className="profile-disclaimer settings-disclaimer">Saved settings apply for this session and reset when you refresh.</p>}
        <div className="form-actions settings-actions">
          <button type="submit" className="app-button app-button--primary" disabled={saving}><AppIcon name="check" size={16} /> {saving ? "Saving…" : "Save settings"}</button>
        </div>
      </form>
    </>
  );
}
