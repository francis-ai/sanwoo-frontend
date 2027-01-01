import { useEffect, useMemo, useState } from "react";
import { adminApi } from "../../api/adminApi.js";
import AppIcon from "../ui/AppIcon.jsx";

function formatTimestamp(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" });
}

function formatJoinedDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-NG", { day: "2-digit", month: "short", year: "numeric" });
}

const emptyDetails = {
  name: "",
  businessName: "",
  businessEmail: "",
  phone: "",
  address: "",
};

export default function AdminBusinessesTable({ search, statusFilter, apiConfigured }) {
  const [businesses, setBusinesses] = useState([]);
  const [loading, setLoading] = useState(apiConfigured);
  const [error, setError] = useState("");
  const [actionId, setActionId] = useState("");
  const [selectedBusiness, setSelectedBusiness] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [editBusiness, setEditBusiness] = useState(null);
  const [editValues, setEditValues] = useState(emptyDetails);

  useEffect(() => {
    if (!apiConfigured) return undefined;
    let active = true;
    adminApi.businesses()
      .then((result) => {
        if (active) setBusinesses(result);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [apiConfigured]);

  const visibleBusinesses = useMemo(() => businesses.filter((business) => {
    const text = `${business.name} ${business.owner} ${business.email} ${business.phone} ${business.location}`.toLowerCase();
    const verified = business.businessVerifiedAt ? "Verified" : "Unverified";
    const matchesStatus = statusFilter === "All statuses"
      || business.payoutStatus === statusFilter
      || verified === statusFilter
      || business.accountStatus === statusFilter.toLowerCase();
    return text.includes(search.toLowerCase()) && matchesStatus;
  }), [businesses, search, statusFilter]);

  function updateBusinessInList(id, changes) {
    setBusinesses((current) => current.map((business) => business.id === id ? { ...business, ...changes } : business));
  }

  async function showDetails(business) {
    setError("");
    setSelectedBusiness(null);
    setDetailsLoading(true);
    try {
      setSelectedBusiness(await adminApi.businessDetails(business.id));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setDetailsLoading(false);
    }
  }

  function startEditing(business) {
    setEditValues({
      name: business.owner || "",
      businessName: business.name || "",
      businessEmail: business.businessEmail || "",
      phone: business.phone || "",
      address: business.location || "",
    });
    setEditBusiness(business);
  }

  async function saveBusiness(event) {
    event.preventDefault();
    setError("");
    setActionId(editBusiness.id);
    try {
      const updated = await adminApi.updateBusiness(editBusiness.id, editValues);
      updateBusinessInList(editBusiness.id, {
        name: updated.businessName,
        owner: updated.name,
        email: updated.businessEmail || updated.email,
        phone: updated.phone,
        location: updated.address,
        accountStatus: updated.accountStatus,
        businessVerifiedAt: updated.businessVerifiedAt,
        payoutStatus: updated.payoutStatus,
      });
      setEditBusiness(null);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setActionId("");
    }
  }

  async function toggleVerification(business) {
    const verified = !business.businessVerifiedAt;
    setError("");
    setActionId(business.id);
    try {
      const result = await adminApi.setBusinessVerification(business.id, verified);
      updateBusinessInList(business.id, { businessVerifiedAt: result.businessVerifiedAt });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setActionId("");
    }
  }

  async function toggleStatus(business) {
    const status = business.accountStatus === "blocked" ? "active" : "blocked";
    if (status === "blocked" && !window.confirm(`Block ${business.name}? They will lose access and new payments will be disabled.`)) return;
    setError("");
    setActionId(business.id);
    try {
      const result = await adminApi.setBusinessStatus(business.id, status);
      updateBusinessInList(business.id, { accountStatus: result.accountStatus });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setActionId("");
    }
  }

  if (!apiConfigured) return <div className="admin-empty-state">Connect the admin API to view business accounts.</div>;
  if (loading) return <div className="admin-empty-state" role="status">Loading business accounts…</div>;
  if (error && businesses.length === 0) return <div className="admin-empty-state" role="alert">{error}</div>;

  return (
    <>
      {error && <p className="admin-table-error" role="alert">{error}</p>}
      <div className="admin-table-scroll">
        <table className="admin-table admin-business-table">
          <thead><tr><th>Business</th><th>Owner</th><th>Contact</th><th>Address</th><th>Verification</th><th>Account</th><th>Payout account</th><th>Joined</th><th>Actions</th></tr></thead>
          <tbody>
            {visibleBusinesses.map((business) => (
              <tr key={business.id}>
                <td><strong>{business.name}</strong><small>{business.email}</small></td>
                <td>{business.owner}</td>
                <td>{business.phone || business.email}</td>
                <td>{business.location || "—"}</td>
                <td>
                  <span className={`admin-table-status ${business.businessVerifiedAt ? "admin-table-status--success" : "admin-table-status--pending"}`}>
                    {business.businessVerifiedAt ? "Verified" : "Unverified"}
                  </span>
                  <small>Email {business.emailVerified ? "verified" : "unverified"}</small>
                </td>
                <td><span className={`admin-table-status ${business.accountStatus === "blocked" ? "admin-table-status--failed" : "admin-table-status--success"}`}>{business.accountStatus || "active"}</span></td>
                <td><span className={`admin-table-status ${business.payoutStatus === "Verified" ? "admin-table-status--success" : "admin-table-status--pending"}`}>{business.payoutStatus}</span></td>
                <td>{formatJoinedDate(business.joinedAt)}</td>
                <td>
                  <details className="admin-row-actions">
                    <summary aria-label={`More actions for ${business.name}`} title="More actions">⋮</summary>
                    <div className="admin-row-actions__menu">
                      <button type="button" onClick={(event) => {
                        event.currentTarget.closest("details").open = false;
                        showDetails(business);
                      }}><AppIcon name="receipt" size={13} /> View details</button>
                      <button type="button" onClick={(event) => {
                        event.currentTarget.closest("details").open = false;
                        startEditing(business);
                      }}><AppIcon name="settings" size={13} /> Edit details</button>
                      <button type="button" disabled={actionId === business.id} onClick={(event) => {
                        event.currentTarget.closest("details").open = false;
                        toggleVerification(business);
                      }}><AppIcon name="check" size={13} /> {business.businessVerifiedAt ? "Remove verification" : "Verify business"}</button>
                      <button type="button" className={business.accountStatus === "blocked" ? "" : "admin-row-actions__danger"} disabled={actionId === business.id} onClick={(event) => {
                        event.currentTarget.closest("details").open = false;
                        toggleStatus(business);
                      }}><AppIcon name="settings" size={13} /> {business.accountStatus === "blocked" ? "Activate business" : "Block business"}</button>
                    </div>
                  </details>
                </td>
              </tr>
            ))}
            {!visibleBusinesses.length && <tr><td className="admin-no-results" colSpan="9">No businesses match your search and filters.</td></tr>}
          </tbody>
        </table>
      </div>
      {detailsLoading && <div className="admin-empty-state" role="status">Loading business details…</div>}
      {selectedBusiness && (
        <div className="admin-payment-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedBusiness(null); }}>
          <section className="admin-payment-modal" role="dialog" aria-modal="true" aria-labelledby="admin-business-detail-title">
            <header>
              <div><p className="admin-eyebrow">BUSINESS PROFILE</p><h2 id="admin-business-detail-title">{selectedBusiness.businessName}</h2></div>
              <button type="button" className="admin-payment-modal__close" aria-label="Close business details" onClick={() => setSelectedBusiness(null)}>×</button>
            </header>
            <div className="admin-payment-modal__status">
              <span className={`admin-table-status ${selectedBusiness.accountStatus === "blocked" ? "admin-table-status--failed" : "admin-table-status--success"}`}>Account: {selectedBusiness.accountStatus}</span>
              <span className={`admin-table-status ${selectedBusiness.businessVerifiedAt ? "admin-table-status--success" : "admin-table-status--pending"}`}>Business: {selectedBusiness.businessVerifiedAt ? "Verified" : "Unverified"}</span>
              <span className={`admin-table-status ${selectedBusiness.emailVerified ? "admin-table-status--success" : "admin-table-status--pending"}`}>Email: {selectedBusiness.emailVerified ? "Verified" : "Unverified"}</span>
            </div>
            <dl className="admin-payment-details">
              <div><dt>Business name</dt><dd>{selectedBusiness.businessName}</dd></div>
              <div><dt>Owner</dt><dd>{selectedBusiness.name}</dd></div>
              <div><dt>Login email</dt><dd>{selectedBusiness.email}</dd></div>
              <div><dt>Business contact</dt><dd>{selectedBusiness.businessEmail || "—"}</dd></div>
              <div><dt>Phone</dt><dd>{selectedBusiness.phone || "—"}</dd></div>
              <div><dt>Address</dt><dd>{selectedBusiness.address || "—"}</dd></div>
              <div><dt>Payout account</dt><dd>{selectedBusiness.payoutAccount.status}{selectedBusiness.payoutAccount.bankName ? ` · ${selectedBusiness.payoutAccount.bankName}` : ""}{selectedBusiness.payoutAccount.accountNumberLast4 ? ` · ending ${selectedBusiness.payoutAccount.accountNumberLast4}` : ""}</dd></div>
              <div><dt>Account name</dt><dd>{selectedBusiness.payoutAccount.accountName || "—"}</dd></div>
              <div><dt>Invoices</dt><dd>{selectedBusiness.invoiceCount}</dd></div>
              <div><dt>Payments</dt><dd>{selectedBusiness.paymentCount}</dd></div>
              <div><dt>Joined</dt><dd>{formatTimestamp(selectedBusiness.joinedAt)}</dd></div>
              <div><dt>Business verified</dt><dd>{formatTimestamp(selectedBusiness.businessVerifiedAt)}</dd></div>
            </dl>
          </section>
        </div>
      )}
      {editBusiness && (
        <div className="admin-payment-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditBusiness(null); }}>
          <section className="admin-payment-modal admin-business-edit-modal" role="dialog" aria-modal="true" aria-labelledby="admin-business-edit-title">
            <header>
              <div><p className="admin-eyebrow">BUSINESS PROFILE</p><h2 id="admin-business-edit-title">Edit business details</h2></div>
              <button type="button" className="admin-payment-modal__close" aria-label="Close edit business details" onClick={() => setEditBusiness(null)}>×</button>
            </header>
            <form className="admin-business-edit-form" onSubmit={saveBusiness}>
              <label>Owner name<input value={editValues.name} maxLength="120" required onChange={(event) => setEditValues((values) => ({ ...values, name: event.target.value }))} /></label>
              <label>Business name<input value={editValues.businessName} maxLength="160" required onChange={(event) => setEditValues((values) => ({ ...values, businessName: event.target.value }))} /></label>
              <label>Business contact email<input type="email" value={editValues.businessEmail} maxLength="254" onChange={(event) => setEditValues((values) => ({ ...values, businessEmail: event.target.value }))} /></label>
              <label>Phone<input value={editValues.phone} maxLength="40" onChange={(event) => setEditValues((values) => ({ ...values, phone: event.target.value }))} /></label>
              <label>Address<textarea value={editValues.address} maxLength="300" rows="3" onChange={(event) => setEditValues((values) => ({ ...values, address: event.target.value }))} /></label>
              <p>Login email and email-verification status are protected and cannot be changed here.</p>
              <button type="submit" className="app-button app-button--primary" disabled={actionId === editBusiness.id}>{actionId === editBusiness.id ? "Saving…" : "Save details"}</button>
            </form>
          </section>
        </div>
      )}
    </>
  );
}
