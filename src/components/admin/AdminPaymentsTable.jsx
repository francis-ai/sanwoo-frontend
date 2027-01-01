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

function formatStatus(status) {
  return String(status || "unknown").replace(/_/g, " ");
}

export default function AdminPaymentsTable({ search, statusFilter, apiConfigured }) {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(apiConfigured);
  const [error, setError] = useState("");
  const [retryingId, setRetryingId] = useState("");
  const [selectedPayment, setSelectedPayment] = useState(null);

  useEffect(() => {
    if (!apiConfigured) return undefined;
    let active = true;
    adminApi.payments()
      .then((result) => {
        if (active) setPayments(result);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [apiConfigured]);

  const visiblePayments = useMemo(() => payments.filter((payment) => {
    const text = `${payment.reference} ${payment.invoiceId} ${payment.businessName} ${payment.customerName} ${payment.customerEmail} ${payment.amount}`.toLowerCase();
    const statusValue = { Paid: "success", Pending: "pending", Failed: "failed" }[statusFilter];
    return text.includes(search.toLowerCase())
      && (statusFilter === "All statuses" || payment.chargeStatus === statusValue);
  }), [payments, search, statusFilter]);

  async function retryPayout(paymentId) {
    setError("");
    setRetryingId(paymentId);
    try {
      const updated = await adminApi.retryPayout(paymentId);
      setPayments((current) => current.map((payment) => payment.id === paymentId
        ? { ...payment, payoutStatus: updated.payoutStatus, payoutMessage: updated.payoutMessage }
        : payment));
    } catch (retryError) {
      setError(retryError.message);
    } finally {
      setRetryingId("");
    }
  }

  if (!apiConfigured) return <div className="admin-empty-state">Payment records appear here after the admin API is connected.</div>;
  if (loading) return <div className="admin-empty-state" role="status">Loading payment records…</div>;
  if (error && payments.length === 0) return <div className="admin-empty-state" role="alert">{error}</div>;

  return (
    <>
      {error && <p className="admin-table-error" role="alert">{error}</p>}
      <div className="admin-table-scroll">
        <table className="admin-table admin-payments-table">
          <thead><tr><th>Reference</th><th>Business / invoice</th><th>Customer</th><th>Amount</th><th>Charge</th><th>Transfer</th><th>Created</th><th>Actions</th></tr></thead>
          <tbody>
            {visiblePayments.map((payment) => (
              <tr key={payment.id}>
                <td><button className="admin-payment-reference" type="button" onClick={() => setSelectedPayment(payment)}>{payment.reference}</button><small>{payment.provider}</small></td>
                <td><strong>{payment.businessName}</strong><small>{payment.invoiceId}</small></td>
                <td>{payment.customerName || payment.customerEmail}<small>{payment.customerEmail}</small></td>
                <td><strong>₦{Number(payment.amount).toLocaleString("en-NG")}</strong></td>
                <td><span className={`admin-table-status admin-table-status--${payment.chargeStatus}`}>{payment.chargeStatus}</span></td>
                <td>
                  <span className={`admin-table-status admin-table-status--${payment.payoutStatus}`}>{payment.payoutStatus.replace("_", " ")}</span>
                  {payment.payoutReference && <small className="admin-payout-reference">Ref: {payment.payoutReference}</small>}
                  {payment.payoutMessage && <small className="admin-payout-message">{payment.payoutMessage}</small>}
                </td>
                <td><time>{formatTimestamp(payment.createdAt)}</time></td>
                <td>
                  <details className="admin-row-actions">
                    <summary aria-label={`More actions for payment ${payment.reference}`} title="More actions">⋮</summary>
                    <div className="admin-row-actions__menu">
                      <button type="button" onClick={(event) => {
                        event.currentTarget.closest("details").open = false;
                        setSelectedPayment(payment);
                      }}><AppIcon name="receipt" size={13} /> View details</button>
                      {payment.chargeStatus === "success" && payment.payoutStatus === "failed" && (
                        <button type="button" disabled={retryingId === payment.id} onClick={(event) => {
                          event.currentTarget.closest("details").open = false;
                          retryPayout(payment.id);
                        }}>
                          <AppIcon name="arrow" size={13} /> {retryingId === payment.id ? "Retrying…" : "Retry payout"}
                        </button>
                      )}
                    </div>
                  </details>
                </td>
              </tr>
            ))}
            {!visiblePayments.length && <tr><td className="admin-no-results" colSpan="8">No payment records match these filters.</td></tr>}
          </tbody>
        </table>
      </div>
      {selectedPayment && (
        <div className="admin-payment-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedPayment(null); }}>
          <section className="admin-payment-modal" role="dialog" aria-modal="true" aria-labelledby="admin-payment-detail-title">
            <header>
              <div><p className="admin-eyebrow">PAYMENT DETAIL</p><h2 id="admin-payment-detail-title">{selectedPayment.reference}</h2></div>
              <button type="button" className="admin-payment-modal__close" aria-label="Close payment details" onClick={() => setSelectedPayment(null)}>×</button>
            </header>
            <div className="admin-payment-modal__status">
              <span className={`admin-table-status admin-table-status--${selectedPayment.chargeStatus}`}>Charge: {formatStatus(selectedPayment.chargeStatus)}</span>
              <span className={`admin-table-status admin-table-status--${selectedPayment.payoutStatus}`}>Payout: {formatStatus(selectedPayment.payoutStatus)}</span>
            </div>
            <dl className="admin-payment-details">
              <div><dt>Amount</dt><dd>₦{Number(selectedPayment.amount).toLocaleString("en-NG")} {selectedPayment.currency || "NGN"}</dd></div>
              <div><dt>Provider</dt><dd>{selectedPayment.provider} · {selectedPayment.gatewayMode || "test"} mode</dd></div>
              <div><dt>Business</dt><dd>{selectedPayment.businessName || "—"}</dd></div>
              <div><dt>Business owner</dt><dd>{selectedPayment.businessOwner || "—"}</dd></div>
              <div><dt>Business contact</dt><dd>{selectedPayment.businessEmail || "—"}</dd></div>
              <div><dt>Invoice</dt><dd>{selectedPayment.invoiceId || "—"}{selectedPayment.invoiceStatus ? ` · ${selectedPayment.invoiceStatus}` : ""}</dd></div>
              <div><dt>Customer</dt><dd>{selectedPayment.customerName || "—"}</dd></div>
              <div><dt>Customer email</dt><dd>{selectedPayment.customerEmail || "—"}</dd></div>
              <div><dt>Payment reference</dt><dd>{selectedPayment.reference}</dd></div>
              <div><dt>Provider transaction</dt><dd>{selectedPayment.providerTransactionId || "—"}</dd></div>
              <div><dt>Created</dt><dd>{formatTimestamp(selectedPayment.createdAt)}</dd></div>
              <div><dt>Confirmed</dt><dd>{formatTimestamp(selectedPayment.verifiedAt)}</dd></div>
              <div><dt>Payout reference</dt><dd>{selectedPayment.payoutReference || "—"}</dd></div>
              <div><dt>Payout attempts</dt><dd>{selectedPayment.payoutAttempts ?? 0}</dd></div>
              <div><dt>Payout update</dt><dd>{selectedPayment.payoutMessage || "—"}</dd></div>
              <div><dt>Business payment email</dt><dd>{formatStatus(selectedPayment.businessEmailStatus || "not started")}</dd></div>
              <div><dt>Customer receipt email</dt><dd>{formatStatus(selectedPayment.receiptEmailStatus || "not started")}</dd></div>
              <div><dt>Last updated</dt><dd>{formatTimestamp(selectedPayment.updatedAt)}</dd></div>
            </dl>
          </section>
        </div>
      )}
    </>
  );
}
