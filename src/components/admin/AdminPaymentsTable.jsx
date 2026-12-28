import { useEffect, useMemo, useState } from "react";
import { adminApi } from "../../api/adminApi.js";
import AppIcon from "../ui/AppIcon.jsx";

export default function AdminPaymentsTable({ search, statusFilter, apiConfigured }) {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(apiConfigured);
  const [error, setError] = useState("");
  const [retryingId, setRetryingId] = useState("");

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
    const text = `${payment.reference} ${payment.invoiceId} ${payment.businessName} ${payment.customerEmail} ${payment.amount}`.toLowerCase();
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
        <table className="admin-table">
          <thead><tr><th>Reference</th><th>Business / invoice</th><th>Customer</th><th>Amount</th><th>Charge</th><th>Transfer</th></tr></thead>
          <tbody>
            {visiblePayments.map((payment) => (
              <tr key={payment.id}>
                <td><strong>{payment.reference}</strong><small>{payment.provider}</small></td>
                <td><strong>{payment.businessName}</strong><small>{payment.invoiceId}</small></td>
                <td>{payment.customerEmail}</td>
                <td><strong>₦{Number(payment.amount).toLocaleString("en-NG")}</strong></td>
                <td><span className={`admin-table-status admin-table-status--${payment.chargeStatus}`}>{payment.chargeStatus}</span></td>
                <td>
                  <span className={`admin-table-status admin-table-status--${payment.payoutStatus}`}>{payment.payoutStatus.replace("_", " ")}</span>
                  {payment.payoutReference && <small className="admin-payout-reference">Ref: {payment.payoutReference}</small>}
                  {payment.payoutStatus === "failed" && (
                    <button className="admin-retry-payout" type="button" onClick={() => retryPayout(payment.id)} disabled={retryingId === payment.id}>
                      {retryingId === payment.id ? "Retrying…" : <><AppIcon name="arrow" size={12} /> Retry</>}
                    </button>
                  )}
                  {payment.payoutMessage && <small className="admin-payout-message">{payment.payoutMessage}</small>}
                </td>
              </tr>
            ))}
            {!visiblePayments.length && <tr><td className="admin-no-results" colSpan="6">No payment records match these filters.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
