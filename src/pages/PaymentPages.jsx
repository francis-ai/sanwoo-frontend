import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { paymentsApi } from "../api/paymentsApi.js";
import BrandLogo from "../components/ui/BrandLogo.jsx";
import { formatNaira } from "../utils/formatCurrency.js";
import "./PaymentPages.css";

function PaymentShell({ children }) {
  return (
    <main className="public-payment-page">
      <div className="public-payment-shell">
        <Link className="public-payment-brand" to="/" aria-label="Sanwoo home"><BrandLogo alt="" /></Link>
        {children}
        <p className="public-payment-footnote">Secure payment checkout · Powered by your business’s payment provider</p>
      </div>
    </main>
  );
}

export function PayInvoicePage() {
  const { token } = useParams();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    paymentsApi.trackVisit({ page: "payment", token })
      .catch((trackingError) => console.error("Could not record payment page activity.", trackingError.message));
    paymentsApi.invoice(token)
      .then((result) => {
        if (active) setInvoice(result);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [token]);

  async function beginCheckout() {
    setError("");
    setSubmitting(true);
    try {
      const checkout = await paymentsApi.checkout(token);
      window.location.assign(checkout.checkoutUrl);
    } catch (checkoutError) {
      setError(checkoutError.message);
      setSubmitting(false);
    }
  }

  return (
    <PaymentShell>
      <section className="public-payment-card">
        <p className="public-payment-eyebrow">INVOICE PAYMENT</p>
        {loading ? <h1>Loading invoice…</h1> : error && !invoice ? <><h1>Payment link unavailable</h1><p className="public-payment-copy">{error}</p></> : invoice && (
          <>
            <p className="public-payment-business">{invoice.businessName}</p>
            <h1>{invoice.id}</h1>
            <p className="public-payment-copy">Invoice for {invoice.customer}</p>
            <div className="public-payment-amount">{formatNaira(invoice.amount)}</div>
            <div className="public-payment-items">
              {invoice.items.map((item, index) => (
                <div className="public-payment-item" key={`${item.description}-${index}`}>
                  <span>{item.description}<small>{item.quantity} × {formatNaira(item.unitPrice)}</small></span>
                  <strong>{formatNaira(item.total)}</strong>
                </div>
              ))}
            </div>
            {invoice.note && <p className="public-payment-note"><strong>Note from the business</strong>{invoice.note}</p>}
            <p className="public-payment-email">{invoice.receiptEmailConfigured
              ? `Receipt will be sent to ${invoice.email} after payment confirmation.`
              : "Email receipts are not configured. You can save your receipt after payment."}</p>
            {invoice.status === "Paid" ? (
              <p className="public-payment-success" role="status">This invoice has already been paid.</p>
            ) : (
              <button type="button" className="app-button app-button--primary public-payment-button" onClick={beginCheckout} disabled={submitting}>
                {submitting ? "Opening secure checkout…" : "Continue to secure payment"}
              </button>
            )}
            {error && <p className="form-error" role="alert">{error}</p>}
          </>
        )}
      </section>
    </PaymentShell>
  );
}

export function PaymentReturnPage() {
  const [searchParams] = useSearchParams();
  const reference = searchParams.get("reference") || searchParams.get("trxref") || searchParams.get("tx_ref") || "";
  const transactionId = searchParams.get("transaction_id") || "";
  const providerStatus = searchParams.get("status");
  const [result, setResult] = useState({ reference: "", payment: null, error: "" });

  useEffect(() => {
    if (!reference || providerStatus === "cancelled") return undefined;
    let active = true;
    paymentsApi.verify(reference, transactionId)
      .then((payment) => {
        if (active) setResult({ reference, payment, error: "" });
      })
      .catch((verifyError) => {
        if (active) setResult({ reference, payment: null, error: verifyError.message });
      });
    return () => { active = false; };
  }, [reference, transactionId, providerStatus]);

  const state = !reference
    ? { loading: false, payment: null, error: "The payment reference is missing. Check your payment provider receipt." }
    : providerStatus === "cancelled"
      ? { loading: false, payment: null, error: "Payment was cancelled. No successful payment was recorded." }
      : result.reference === reference
        ? { loading: false, payment: result.payment, error: result.error }
        : { loading: true, payment: null, error: "" };

  return (
    <PaymentShell>
      <section className="public-payment-card public-payment-result">
        {state.loading ? (
          <><span className="public-payment-spinner" aria-hidden="true" /><h1>Confirming your payment</h1><p className="public-payment-copy">We’re verifying this transaction securely with the payment provider.</p></>
        ) : state.payment?.chargeStatus === "success" ? (
          <>
            <span className="public-payment-check" aria-hidden="true">✓</span>
            <p className="public-payment-eyebrow">PAYMENT CONFIRMED</p>
            <h1>Thank you.</h1>
            <p className="public-payment-copy">Your payment has been verified. The business’s payout is {state.payment.payoutStatus === "success" ? "confirmed" : "being processed"}.</p>
            <p className="public-payment-reference">Reference: {state.payment.reference}</p>
            {state.payment.receiptEmailStatus === "sent" && <p className="public-payment-email" role="status">A receipt was emailed to the address used at checkout.</p>}
            {["failed", "not_configured"].includes(state.payment.receiptEmailStatus) && <p className="public-payment-email" role="status">We couldn’t email your receipt. You can view and print it below.</p>}
            <Link className="public-payment-receipt-link" to={`/receipt/${encodeURIComponent(state.payment.reference)}`}>View and print receipt</Link>
          </>
        ) : (
          <><p className="public-payment-eyebrow">PAYMENT NOT CONFIRMED</p><h1>We couldn’t verify it.</h1><p className="public-payment-copy" role="alert">{state.error || "The provider did not confirm a successful payment. Contact the business before retrying."}</p></>
        )}
        {!state.loading && <Link className="public-payment-back" to="/">Return to Sanwoo</Link>}
      </section>
    </PaymentShell>
  );
}
