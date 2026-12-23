import { useState } from "react";
import { useNavigate, useOutletContext, useParams } from "react-router-dom";
import { useWorkspaceData } from "../context/useWorkspaceData.js";
import AppIcon from "../components/ui/AppIcon.jsx";
import PageIntro from "../components/ui/PageIntro.jsx";
import Panel from "../components/ui/Panel.jsx";
import StatusBadge from "../components/ui/StatusBadge.jsx";
import TimelineRow from "../components/invoices/TimelineRow.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import { formatNaira } from "../utils/formatCurrency.js";

export default function InvoiceDetailPage() {
  const { invoiceId } = useParams();
  const navigate = useNavigate();
  const { basePath, localData } = useOutletContext();
  const { invoices, notify } = useWorkspaceData();
  const [copyError, setCopyError] = useState("");
  const invoice = invoices.find((item) => item.id === invoiceId);
  const invoiceItems = invoice?.items?.length
    ? invoice.items
    : invoice
      ? [{ description: invoice.item, quantity: 1, unitPrice: invoice.amount, total: invoice.amount }]
      : [];

  async function copyLink() {
    setCopyError("");
    try {
      if (!invoice?.paymentLink) throw new Error("This invoice does not have a payment link yet.");
      if (!navigator.clipboard) throw new Error("Clipboard access is unavailable in this browser.");
      await navigator.clipboard.writeText(invoice.paymentLink);
      notify("Payment link copied.");
    } catch (error) {
      setCopyError(error.message);
    }
  }

  if (!invoice) return <EmptyState title="Invoice not found" copy="This invoice may have been removed or the link may be incorrect." />;

  return (
    <>
      <button type="button" className="back-link" onClick={() => navigate(`${basePath}/invoices`)}><AppIcon name="back" size={15} /> Back to invoices</button>
      <PageIntro eyebrow="Invoice detail" title={invoice.id} action={<StatusBadge status={invoice.status} />} />
      <div className="detail-grid">
        <div className="detail-stack">
          <Panel className="invoice-summary">
            <div className="invoice-summary__customer"><span>Customer</span><strong>{invoice.customer}</strong><small>{invoice.email}</small></div>
            <div className="invoice-summary__total"><strong>{formatNaira(invoice.amount)}</strong><small>Due {invoice.due || invoice.dueDate || "Not set"}</small></div>
          </Panel>
          <Panel title="Items" className="invoice-items-panel">
            {invoiceItems.map((item, index) => (
              <div className="invoice-item-line" key={`${item.description}-${index}`}>
                <span><strong>{item.description}</strong><small>Qty {item.quantity} × {formatNaira(item.unitPrice)}</small></span>
                <strong>{formatNaira(item.total)}</strong>
              </div>
            ))}
            <div className="invoice-total-line"><strong>Total due</strong><strong>{formatNaira(invoice.amount)}</strong></div>
          </Panel>
          <div className="detail-actions">
            <button type="button" className="app-button app-button--primary" onClick={() => notify("WhatsApp reminders aren’t connected yet.")}>Send WhatsApp reminder</button>
            <button type="button" className="app-button app-button--outline" disabled>PDF export coming later</button>
          </div>
        </div>
        <div className="detail-stack">
          <Panel title="Payment link" className="payment-link-panel">
            <p>Share this link with your customer. It expires automatically after two hours.</p>
            <button type="button" className="copy-link" onClick={copyLink} disabled={!invoice.paymentLink}><span>{invoice.paymentLink || "Payment link not available"}</span><AppIcon name="copy" size={16} /></button>
            {copyError && <p className="form-error" role="alert">{copyError}</p>}
            <div className="payment-link-actions"><button type="button" onClick={() => notify("WhatsApp sharing isn’t connected yet.")}>WhatsApp</button><button type="button" onClick={() => notify("Email sharing isn’t connected yet.")}>Email</button></div>
            <div className="link-expiry"><span className="expiry-dot" /> {localData ? `This sample link is not live. Configured expiry: ${invoice.paymentLinkExpiryHours || 2} hours.` : "Payment link status is supplied by the API."}</div>
          </Panel>
          <Panel title="Timeline" className="timeline-panel">
            <TimelineRow title="Created" detail={`${invoice.date || "Today"} · 10:20 AM`} />
            <TimelineRow title="Link shared" detail={`${invoice.date || "Today"} · 10:21 AM`} />
            <TimelineRow title={invoice.status === "Paid" ? "Payment received" : "Awaiting payment"} detail={invoice.status === "Paid" ? "Payment confirmed" : "Open"} />
          </Panel>
        </div>
      </div>
    </>
  );
}
