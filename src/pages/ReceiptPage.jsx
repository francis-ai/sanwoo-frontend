import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import BrandLogo from "../components/ui/BrandLogo.jsx";
import { demoInvoices } from "../data/demoData.js";
import { formatNaira } from "../utils/formatCurrency.js";
import "./ReceiptPage.css";

export default function ReceiptPage() {
  const { invoiceId } = useParams();
  const invoice = demoInvoices.find((item) => item.id === invoiceId && item.status === "Paid");

  useEffect(() => {
    document.title = invoice ? `Payment receipt — Sanwoo` : "Receipt not found — Sanwoo";
  }, [invoice]);

  return (
    <main className="receipt-page">
      <div className="receipt-shell">
        <Link className="receipt-brand" to="/" aria-label="Sanwoo home"><BrandLogo className="receipt-brand__logo" alt="" /></Link>
        {invoice ? (
          <section className="receipt-card" aria-labelledby="receipt-title">
            <p className="receipt-sample-tag">Example receipt · Sample data</p>
            <div className="receipt-success-mark" aria-hidden="true">✓</div>
            <p className="receipt-status">Payment received</p>
            <h1 id="receipt-title">{formatNaira(invoice.amount)}</h1>
            <p className="receipt-note">This is an example receipt. No real payment was made.</p>

            <dl className="receipt-details">
              <div><dt>Paid by</dt><dd>{invoice.customer}</dd></div>
              <div><dt>For</dt><dd>{invoice.item}</dd></div>
              <div><dt>Invoice</dt><dd>{invoice.id}</dd></div>
              <div><dt>Payment date</dt><dd>{invoice.date}</dd></div>
              <div><dt>Payment method</dt><dd>Bank transfer</dd></div>
              <div><dt>Receipt reference</dt><dd>RCPT-{invoice.id}</dd></div>
            </dl>

            <Link className="receipt-back-link" to="/login">Back to sign in</Link>
          </section>
        ) : (
          <section className="receipt-card receipt-card--missing">
            <h1>Receipt not found</h1>
            <p>This sample receipt is unavailable. Try the example payment receipt instead.</p>
            <Link className="app-button app-button--primary" to="/receipt/INV-1047">Open sample receipt</Link>
          </section>
        )}
      </div>
    </main>
  );
}
