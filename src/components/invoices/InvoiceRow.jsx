import { Link } from "react-router-dom";
import AppIcon from "../ui/AppIcon.jsx";
import StatusBadge from "../ui/StatusBadge.jsx";
import { formatNaira } from "../../utils/formatCurrency.js";

export default function InvoiceRow({ invoice, to }) {
  return (
    <Link className="invoice-row" to={to}>
      <span className={`invoice-row__icon invoice-row__icon--${invoice.status.toLowerCase()}`}><AppIcon name="receipt" size={18} /></span>
      <span className="invoice-row__main"><strong>{invoice.id}</strong><small>{invoice.customer} · {invoice.date}</small></span>
      <span className="invoice-row__amount"><strong>{formatNaira(invoice.amount)}</strong><StatusBadge status={invoice.status} /></span>
      <span className="invoice-row__chevron" aria-hidden="true">›</span>
    </Link>
  );
}
