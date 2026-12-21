import { useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { useWorkspaceData } from "../context/useWorkspaceData.js";
import { useAuth } from "../context/useAuth.js";
import AppIcon from "../components/ui/AppIcon.jsx";
import PageIntro from "../components/ui/PageIntro.jsx";
import Panel from "../components/ui/Panel.jsx";
import { formatNaira } from "../utils/formatCurrency.js";

export default function DashboardPage() {
  const { basePath, localData } = useOutletContext();
  const { invoices, summary } = useWorkspaceData();
  const { user } = useAuth();
  const [period, setPeriod] = useState("Today");
  const recent = invoices.slice(0, 3);

  return (
    <>
      <PageIntro title="Dashboard" />
      <section className="welcome-banner">
        <div><h2>Good morning, {user?.name || (localData ? "Teni" : "there")}</h2><p>Here’s your business at a glance.</p><small>{new Date().toLocaleDateString("en-NG", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</small></div>
        <span className="welcome-spark" aria-hidden="true">✳</span>
      </section>
      <div className="period-tabs" role="group" aria-label="Summary period">
        {["Today", "This week", "This month"].map((item) => <button type="button" className={period === item ? "is-selected" : ""} onClick={() => setPeriod(item)} key={item}>{item}</button>)}
      </div>
      <div className="dashboard-grid">
        <Panel className="balance-panel">
          <div className="panel-overline">Available balance</div>
          <strong className="balance-amount">{formatNaira(summary?.availableBalance)}</strong>
          <div className="balance-footer"><span>{formatNaira(summary?.pendingSettlement)} pending settlement</span><Link className="app-button app-button--soft" to={`${basePath}/invoices`}>Invoices <AppIcon name="arrow" size={15} /></Link></div>
        </Panel>
        <Panel className="invoice-first-panel">
          <div><h2>Invoice-first payments</h2><p>Create an invoice, then share its secure link from Invoice detail. Links expire after two hours.</p></div>
          <Link className="app-button app-button--primary" to={`${basePath}/invoices/new`}><AppIcon name="plus" size={16} /> Create invoice</Link>
        </Panel>
        <div className="metric-row">
          <Panel className="metric-card"><span className="metric-icon"><AppIcon name="arrow" size={17} /></span><span className="metric-label">Collected</span><strong>{formatNaira(summary?.collected)}</strong><small>{summary?.monthlyChange > 0 ? "+" : ""}{summary?.monthlyChange}% from last month</small></Panel>
          <Panel className="metric-card"><span className="metric-icon metric-icon--gold"><AppIcon name="receipt" size={17} /></span><span className="metric-label">Invoices paid</span><strong>{summary?.paidInvoiceCount}</strong><small>Across {summary?.customerCount} customers</small></Panel>
        </div>
        <Panel title="Recent activity" className="activity-panel">
          <div className="activity-list">
            {recent.map((invoice, index) => (
              <Link className="activity-row" key={invoice.id} to={`${basePath}/invoices/${encodeURIComponent(invoice.id)}`}>
                <span className={`activity-icon activity-icon--${index}`}><AppIcon name={invoice.status === "Paid" ? "check" : "receipt"} size={16} /></span>
                <span className="activity-description"><strong>{invoice.status === "Paid" ? `Payment from ${invoice.customer}` : `Invoice ${invoice.id} ${invoice.status === "Pending" ? "sent" : "overdue"}`}</strong><small>{invoice.status} · {invoice.date}</small></span>
                <strong className={invoice.status === "Paid" ? "activity-amount is-paid" : "activity-amount"}>{invoice.status === "Paid" ? "+" : ""}{formatNaira(invoice.amount)}</strong>
              </Link>
            ))}
          </div>
          <Link className="app-button app-button--outline activity-view-all" to={`${basePath}/invoices`}>View all invoices <AppIcon name="arrow" size={15} /></Link>
        </Panel>
      </div>
    </>
  );
}
