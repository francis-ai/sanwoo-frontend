import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { paymentsApi } from "../api/paymentsApi.js";
import BrandLogo from "../components/ui/BrandLogo.jsx";
import { demoInvoices } from "../data/demoData.js";
import { formatNaira } from "../utils/formatCurrency.js";
import "./ReceiptPage.css";

const defaultBrandColor = "#123C35";

function sampleReceipt(invoice) {
  if (!invoice) return null;
  return {
    reference: `RCPT-${invoice.id}`,
    invoiceNumber: invoice.id,
    businessName: "Sanwoo · Your business",
    logoDataUrl: null,
    brandColor: defaultBrandColor,
    customer: invoice.customer,
    note: invoice.note || "",
    items: [{
      description: invoice.item,
      quantity: 1,
      unitPrice: invoice.amount,
      total: invoice.amount,
    }],
    amount: invoice.amount,
    paidAt: invoice.date,
    provider: "Bank transfer",
    isSample: true,
  };
}

function formatPaymentDate(receipt) {
  if (receipt.isSample) return receipt.paidAt;
  const date = new Date(receipt.paidAt);
  return Number.isNaN(date.getTime())
    ? "Confirmed"
    : date.toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" });
}

function readableBrandText(hexColor) {
  const [red, green, blue] = hexColor.slice(1).match(/.{2}/g).map((part) => parseInt(part, 16) / 255);
  const channels = [red, green, blue].map((channel) => (
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  ));
  const luminance = (0.2126 * channels[0]) + (0.7152 * channels[1]) + (0.0722 * channels[2]);
  return (1.05 / (luminance + 0.05)) > ((luminance + 0.05) / 0.05) ? "#FFFFFF" : "#163F32";
}

export default function ReceiptPage() {
  const { invoiceId } = useParams();
  const sampleInvoice = demoInvoices.find((item) => item.id === invoiceId && item.status === "Paid");
  const [loadedReceipt, setLoadedReceipt] = useState({ reference: "", receipt: null, error: "" });
  const exampleReceipt = sampleReceipt(sampleInvoice);
  const isLoadedReference = loadedReceipt.reference === invoiceId;
  const receipt = exampleReceipt || (isLoadedReference ? loadedReceipt.receipt : null);
  const loading = !exampleReceipt && !isLoadedReference;
  const error = isLoadedReference ? loadedReceipt.error : "";
  const pageTitle = receipt ? `Payment receipt — ${receipt.businessName}` : "Payment receipt — Sanwoo";

  useEffect(() => {
    document.title = pageTitle;
  }, [pageTitle]);

  useEffect(() => {
    if (sampleInvoice) return undefined;
    paymentsApi.trackVisit({ page: "receipt", reference: invoiceId })
      .catch((trackingError) => console.error("Could not record receipt page activity.", trackingError.message));
    let active = true;
    paymentsApi.receipt(invoiceId)
      .then((result) => {
        if (active) setLoadedReceipt({ reference: invoiceId, receipt: { ...result, isSample: false }, error: "" });
      })
      .catch((requestError) => {
        if (active) setLoadedReceipt({ reference: invoiceId, receipt: null, error: requestError.message });
      });
    return () => { active = false; };
  }, [invoiceId, sampleInvoice]);

  const brandColor = /^#[0-9a-f]{6}$/i.test(receipt?.brandColor || "")
    ? receipt.brandColor
    : defaultBrandColor;
  const brandTextColor = readableBrandText(brandColor);

  return (
    <main className="receipt-page">
      <div className="receipt-shell">
        {loading ? (
          <section className="receipt-card receipt-card--state" role="status">Loading receipt…</section>
        ) : error || !receipt ? (
          <section className="receipt-card receipt-card--missing">
            <h1>Receipt unavailable</h1>
            <p>{error || "A confirmed payment receipt could not be found."}</p>
            <Link className="receipt-back-link" to="/">Return to Sanwoo</Link>
          </section>
        ) : (
          <section className="receipt-card" style={{ "--receipt-brand-color": brandColor, "--receipt-brand-contrast": brandTextColor }} aria-labelledby="receipt-title">
            <header className="receipt-header">
              <div className="receipt-business-brand">
                {receipt.isSample ? (
                  <BrandLogo className="receipt-brand__logo" alt="Sanwoo" />
                ) : receipt.logoDataUrl ? (
                  <img className="receipt-business-logo" src={receipt.logoDataUrl} alt={`${receipt.businessName} logo`} />
                ) : (
                  <strong className="receipt-business-name">{receipt.businessName}</strong>
                )}
              </div>
              <span className="receipt-type">PAYMENT RECEIPT</span>
            </header>
            {receipt.isSample && <p className="receipt-sample-tag">Example receipt · Sample data</p>}
            <div className="receipt-success-mark" aria-hidden="true">✓</div>
            <p className="receipt-status">Payment received</p>
            <h1 id="receipt-title">{formatNaira(receipt.amount)}</h1>
            <p className="receipt-note">
              {receipt.isSample
                ? "This is an example receipt. No real payment was made."
                : `Paid to ${receipt.businessName}.`}
            </p>

            {receipt.note && <p className="receipt-invoice-note"><strong>Invoice note</strong>{receipt.note}</p>}

            <div className="receipt-items" aria-label="Invoice items">
              {(Array.isArray(receipt.items) ? receipt.items : []).map((item, index) => (
                <div className="receipt-item" key={`${item.description}-${index}`}>
                  <span>{item.description}<small>{item.quantity} × {formatNaira(item.unitPrice)}</small></span>
                  <strong>{formatNaira(item.total)}</strong>
                </div>
              ))}
            </div>

            <dl className="receipt-details">
              <div><dt>Paid by</dt><dd>{receipt.customer}</dd></div>
              <div><dt>Invoice</dt><dd>{receipt.invoiceNumber}</dd></div>
              <div><dt>Payment date</dt><dd>{formatPaymentDate(receipt)}</dd></div>
              {receipt.businessEmail && <div><dt>Business contact</dt><dd>{receipt.businessEmail}</dd></div>}
              <div><dt>Payment provider</dt><dd>{receipt.provider === "paystack" ? "Paystack" : receipt.provider === "flutterwave" ? "Flutterwave" : receipt.provider}</dd></div>
              <div><dt>Receipt reference</dt><dd>{receipt.reference}</dd></div>
            </dl>

            <div className="receipt-actions">
              <button type="button" className="receipt-print-button" onClick={() => window.print()}>Print / Save PDF</button>
              <Link className="receipt-back-link" to="/">Return to Sanwoo</Link>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
