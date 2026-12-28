import { useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { useWorkspaceData } from "../context/useWorkspaceData.js";
import AppIcon from "../components/ui/AppIcon.jsx";
import PageIntro from "../components/ui/PageIntro.jsx";
import Panel from "../components/ui/Panel.jsx";
import { formatNaira } from "../utils/formatCurrency.js";

function createInvoiceItem(id) {
  return { id, description: "", quantity: "1", unitPrice: "" };
}

function dateAfterDays(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export default function CreateInvoicePage() {
  const navigate = useNavigate();
  const { basePath, localData } = useOutletContext();
  const { createInvoice, businessSettings, customers } = useWorkspaceData();
  const [customerMode, setCustomerMode] = useState(customers.length ? "existing" : "new");
  const [selectedCustomerEmail, setSelectedCustomerEmail] = useState("");
  const [form, setForm] = useState(() => ({
    customer: "",
    email: "",
    note: "",
    dueDate: dateAfterDays(businessSettings.defaultDueDays),
  }));
  const [items, setItems] = useState([createInvoiceItem(1)]);
  const [nextItemId, setNextItemId] = useState(2);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));
  const updateItem = (id, key) => (event) => {
    const value = event.target.value;
    setItems((current) => current.map((item) => item.id === id ? { ...item, [key]: value } : item));
  };
  const total = items.reduce((sum, item) => {
    const quantity = Number(item.quantity);
    const unitPrice = Number(item.unitPrice);
    return sum + (Number.isFinite(quantity) && Number.isFinite(unitPrice) ? quantity * unitPrice : 0);
  }, 0);
  const selectedCustomer = customers.find((customer) => customer.email === selectedCustomerEmail);

  function addItem() {
    setItems((current) => [...current, createInvoiceItem(nextItemId)]);
    setNextItemId((id) => id + 1);
  }

  function removeItem(id) {
    setItems((current) => current.filter((item) => item.id !== id));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      const invoiceItems = items.map((item) => ({
        description: item.description.trim(),
        quantity: Number(item.quantity),
        unitPrice: Number(item.unitPrice),
        total: Number(item.quantity) * Number(item.unitPrice),
      }));
      const customer = customerMode === "existing" ? selectedCustomer?.name : form.customer.trim();
      const email = customerMode === "existing" ? selectedCustomer?.email : form.email.trim();
      if (!customer || !email) throw new Error("Choose a saved customer or enter the new customer’s details.");
      const invoice = await createInvoice({
        customer,
        email,
        note: form.note.trim(),
        item: invoiceItems.map((item) => item.description).join(", "),
        items: invoiceItems,
        amount: total,
        dueDate: form.dueDate,
        paymentLinkExpiryHours: businessSettings.paymentLinkExpiryHours,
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
            <div className="customer-mode-tabs" role="group" aria-label="Choose invoice customer">
              <button type="button" className={customerMode === "existing" ? "is-selected" : ""} onClick={() => setCustomerMode("existing")} disabled={!customers.length}>Existing customer</button>
              <button type="button" className={customerMode === "new" ? "is-selected" : ""} onClick={() => setCustomerMode("new")}>New customer</button>
            </div>
            {customerMode === "existing" ? (
              <label className="field-label">Choose customer
                <select required value={selectedCustomerEmail} onChange={(event) => setSelectedCustomerEmail(event.target.value)}>
                  <option value="">Select a saved customer</option>
                  {customers.map((customer) => <option value={customer.email} key={customer.email}>{customer.name} · {customer.email}</option>)}
                </select>
              </label>
            ) : (
              <>
                <label className="field-label">Customer name<input required autoComplete="name" value={form.customer} onChange={update("customer")} placeholder="Customer name or business" /></label>
                <label className="field-label">Email address<input required type="email" autoComplete="email" value={form.email} onChange={update("email")} placeholder="Email address" /></label>
              </>
            )}
          </Panel>
          <Panel title="Invoice total" className="form-panel total-panel">
            <div className="invoice-total-line"><span>Subtotal</span><strong>{formatNaira(total)}</strong></div>
            <div className="invoice-total-line invoice-total-line--last"><strong>Total due</strong><strong>{formatNaira(total)}</strong></div>
          </Panel>
        </div>
        <div className="create-form-stack">
          <Panel title="Items" className="form-panel">
            <p className="panel-copy">Add one or more products or services. Each line total updates automatically.</p>
            <div className="invoice-editor-items">
              {items.map((item, index) => (
                <fieldset className="invoice-editor-item" key={item.id}>
                  <legend>Item {index + 1}</legend>
                  <label className="field-label">Description<input required value={item.description} onChange={updateItem(item.id, "description")} placeholder="e.g. Event makeup package" /></label>
                  <div className="invoice-item-inputs">
                    <label className="field-label">Quantity<input required type="number" min="1" step="1" value={item.quantity} onChange={updateItem(item.id, "quantity")} /></label>
                    <label className="field-label">Unit price (NGN)<input required inputMode="numeric" type="number" min="1" step="1" value={item.unitPrice} onChange={updateItem(item.id, "unitPrice")} placeholder="0" /></label>
                  </div>
                  <div className="invoice-editor-item__footer">
                    <span>Line total <strong>{formatNaira(Number(item.quantity) * Number(item.unitPrice))}</strong></span>
                    <button type="button" className="text-button" onClick={() => removeItem(item.id)} disabled={items.length === 1}>Remove</button>
                  </div>
                </fieldset>
              ))}
            </div>
            <button type="button" className="app-button app-button--outline add-invoice-item" onClick={addItem}><AppIcon name="plus" size={15} /> Add another item</button>
            <label className="field-label">Due date<input required type="date" value={form.dueDate} onChange={update("dueDate")} /></label>
            <label className="field-label"><span className="field-label__heading">Note to customer <span className="field-optional">Optional</span></span><textarea rows="4" maxLength="2000" value={form.note} onChange={update("note")} placeholder="Add payment instructions, delivery details, or a thank-you note." /></label>
          </Panel>
          {error && <p className="form-error" role="alert">{error}</p>}
          {localData && <p className="demo-note">Changes are stored only in this browser session. No payment is processed.</p>}
          <div className="form-actions"><button type="button" className="app-button app-button--outline" onClick={() => navigate(`${basePath}/invoices`)}>Cancel</button><button type="submit" className="app-button app-button--primary" disabled={saving}><AppIcon name="check" size={16} /> {saving ? "Creating…" : "Create invoice"}</button></div>
        </div>
      </form>
    </>
  );
}
