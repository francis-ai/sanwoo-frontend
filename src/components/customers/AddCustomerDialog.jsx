import { useState } from "react";

export default function AddCustomerDialog({ onSubmit, onClose }) {
  const [customer, setCustomer] = useState({ name: "", email: "" });
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    try {
      await onSubmit({ name: customer.name.trim(), email: customer.email.trim() });
      onClose();
    } catch (submitError) {
      setError(submitError.message);
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <form className="customer-modal" onSubmit={handleSubmit} role="dialog" aria-modal="true" aria-labelledby="add-customer-title">
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close dialog">×</button>
        <p className="app-eyebrow">Customer list</p>
        <h2 id="add-customer-title">Add a customer</h2>
        <p className="page-intro__copy">Save their details to make future invoices quicker.</p>
        <label className="field-label">Customer name<input required autoFocus value={customer.name} onChange={(event) => setCustomer((current) => ({ ...current, name: event.target.value }))} placeholder="Name or business" /></label>
        <label className="field-label">Email address<input required type="email" value={customer.email} onChange={(event) => setCustomer((current) => ({ ...current, email: event.target.value }))} placeholder="name@example.com" /></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="form-actions"><button type="button" className="app-button app-button--outline" onClick={onClose}>Cancel</button><button type="submit" className="app-button app-button--primary">Add customer</button></div>
      </form>
    </div>
  );
}
