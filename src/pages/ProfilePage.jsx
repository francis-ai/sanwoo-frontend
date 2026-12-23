import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { useAuth } from "../context/useAuth.js";
import { useWorkspaceData } from "../context/useWorkspaceData.js";
import PageIntro from "../components/ui/PageIntro.jsx";
import Panel from "../components/ui/Panel.jsx";
import StatusBadge from "../components/ui/StatusBadge.jsx";

function profileFromUser(user) {
  return {
    name: user?.name || "",
    email: user?.email || "",
    businessName: user?.businessName || "",
    businessEmail: user?.businessEmail || user?.email || "",
    phone: user?.phone || "",
    address: user?.address || "",
    password: "",
    confirmPassword: "",
  };
}

export default function ProfilePage() {
  const { localData } = useOutletContext();
  const { user, updateProfile } = useAuth();
  const { notify } = useWorkspaceData();
  const [form, setForm] = useState(() => profileFromUser(user));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const update = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
  };

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (form.password && form.password.length < 8) {
      setError("Your new password must be at least 8 characters.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Your new password and confirmation do not match.");
      return;
    }

    const changes = {
      name: form.name.trim(),
      email: form.email.trim(),
      businessName: form.businessName.trim(),
      businessEmail: form.businessEmail.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
    };
    if (form.password) changes.password = form.password;

    setSaving(true);
    try {
      const savedUser = await updateProfile(changes);
      setForm({ ...profileFromUser(savedUser), password: "", confirmPassword: "" });
      notify("Profile updated.");
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageIntro title="Business profile" copy="Manage your account and the details customers see on your invoices." />
      <div className="profile-grid">
        <Panel title="Profile details" className="profile-panel">
          <form onSubmit={handleSubmit}>
            <div className="profile-edit-grid">
              <label className="field-label">Your name<input required autoComplete="name" value={form.name} onChange={update("name")} disabled={saving} /></label>
              <label className="field-label">Sign-in email<input required type="email" autoComplete="email" value={form.email} onChange={update("email")} disabled={saving} /></label>
              <label className="field-label">Business name<input required autoComplete="organization" value={form.businessName} onChange={update("businessName")} disabled={saving} /></label>
              <label className="field-label">Business email<input type="email" autoComplete="work email" value={form.businessEmail} onChange={update("businessEmail")} disabled={saving} /></label>
              <label className="field-label">Phone number<input type="tel" autoComplete="tel" value={form.phone} onChange={update("phone")} placeholder="+234" disabled={saving} /></label>
              <label className="field-label">Business address<input autoComplete="street-address" value={form.address} onChange={update("address")} placeholder="Street address, city" disabled={saving} /></label>
            </div>
            <div className="profile-password-section">
              <h3>Change password</h3>
              <p className="panel-copy">Leave these blank to keep your current password.</p>
              <div className="profile-edit-grid">
                <label className="field-label">New password<input type="password" autoComplete="new-password" minLength={8} value={form.password} onChange={update("password")} disabled={saving} placeholder="At least 8 characters" /></label>
                <label className="field-label">Confirm new password<input type="password" autoComplete="new-password" minLength={8} value={form.confirmPassword} onChange={update("confirmPassword")} disabled={saving} placeholder="Re-enter new password" /></label>
              </div>
            </div>
            {error && <p className="form-error" role="alert">{error}</p>}
            {localData && <p className="profile-disclaimer">Profile edits are temporary in this test workspace and reset when you refresh.</p>}
            <div className="form-actions profile-form-actions">
              <button type="submit" className="app-button app-button--primary" disabled={saving}>{saving ? "Saving…" : "Save changes"}</button>
            </div>
          </form>
        </Panel>
        <Panel title="Payment destination" className="profile-panel">
          <p className="panel-copy">Payments are settled directly to this bank account through your payment provider.</p>
          <div className="bank-card"><span className="bank-card__symbol">₦</span><div><strong>GTBank</strong><small>•••• •••• 4821</small></div><StatusBadge status="Verified" /></div>
          <p className="profile-disclaimer">{localData ? "Bank details shown here are sample information. Bank details are masked." : "Bank details are masked. Update them through account settings."}</p>
        </Panel>
      </div>
    </>
  );
}
