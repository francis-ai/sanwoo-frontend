import { useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { useWorkspaceData } from "../context/useWorkspaceData.js";
import AppIcon from "../components/ui/AppIcon.jsx";
import PageIntro from "../components/ui/PageIntro.jsx";
import Panel from "../components/ui/Panel.jsx";
import { formatNaira } from "../utils/formatCurrency.js";

export default function CreateInvoicePage() {
  const navigate = useNavigate();
  const { basePath, localData } = useOutletContext();
  const { createInvoice } = useWorkspaceData();
  const [form, setForm] = useState({ customer: "", email: "", item: "", amount: "", dueDate: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      const invoice = await createInvoice({
        customer: form.customer.trim(),
        email: form.email.trim(),
        item: form.item.trim(),
        amount: Number(form.amount),
        dueDate: form.dueDate,
        due: form.dueDate ? new Date(`${form.dueDate}T00:00:00`).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "",
      });
      navigate(`${basePath}/invoices/${encodeURIComponent(invoice.id)}`);
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <button type="button" className="back-link" onClick={() => navigate(`${basePath}/invoices`)}><AppIcon name="back" size={15} /> Back to invoices</button>
      <PageIntro eyebrow="Invoices" title="Create invoice" copy="Add everything your customer is paying for, then prepare a payment link." />
      <form className="create-invoice-grid" onSubmit={handleSubmit}>
        <div className="create-form-stack">
          <Panel title="Customer" className="form-panel">
            <p className="panel-copy">The invoice will be addressed to this customer.</p>
            <label className="field-label">Customer name<input required autoComplete="name" value={form.customer} onChange={update("customer")} placeholder="Customer name or business" /></label>
            <label className="field-label">Email address<input required type="email" autoComplete="email" value={form.email} onChange={update("email")} placeholder="Email address" /></label>
          </Panel>
          <Panel title="Invoice total" className="form-panel total-panel">
            <div className="invoice-total-line"><span>Subtotal</span><strong>{formatNaira(form.amount)}</strong></div>
            <div className="invoice-total-line invoice-total-line--last"><strong>Total due</strong><strong>{formatNaira(form.amount)}</strong></div>
          </Panel>
        </div>
        <div className="create-form-stack">
          <Panel title="Items" className="form-panel">
            <p className="panel-copy">Add the service or product your customer is paying for.</p>
            <label className="field-label">Item description<input required value={form.item} onChange={update("item")} placeholder="e.g. Event makeup package" /></label>
            <label className="field-label">Amount (NGN)<input required inputMode="numeric" type="number" min="1" step="1" value={form.amount} onChange={update("amount")} placeholder="0.00" /></label>
            <label className="field-label">Due date<input required type="date" value={form.dueDate} onChange={update("dueDate")} /></label>
          </Panel>
          {error && <p className="form-error" role="alert">{error}</p>}
          {localData && <p className="demo-note">Changes are stored only in this browser session. No payment is processed.</p>}
          <div className="form-actions"><button type="button" className="app-button app-button--outline" onClick={() => navigate(`${basePath}/invoices`)}>Cancel</button><button type="submit" className="app-button app-button--primary" disabled={saving}><AppIcon name="check" size={16} /> {saving ? "Creating…" : "Create invoice"}</button></div>
        </div>
      </form>
    </>
  );
}
