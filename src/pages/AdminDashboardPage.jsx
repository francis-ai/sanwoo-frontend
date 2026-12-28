import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth.js";
import AppIcon from "../components/ui/AppIcon.jsx";
import BrandLogo from "../components/ui/BrandLogo.jsx";
import AdminPaymentsTable from "../components/admin/AdminPaymentsTable.jsx";
import PaymentGatewaySettings from "../components/admin/PaymentGatewaySettings.jsx";
import "./AdminDashboardPage.css";

const demoMetrics = [
  { label: "Business accounts", value: "1,284", change: "+8.4% this month", icon: "building" },
  { label: "Invoices created", value: "18,642", change: "+12.1% this month", icon: "receipt" },
  { label: "Payment volume", value: "₦84.2M", change: "+6.7% this month", icon: "arrow" },
  { label: "Successful payments", value: "96.8%", change: "Across demo activity", icon: "check" },
];

const demoActivity = [
  { title: "New business account", detail: "Amaka Beauty Studio · Lagos", time: "12 min ago", status: "Active" },
  { title: "Payment confirmed", detail: "₦85,000 · Kola Repairs", time: "38 min ago", status: "Paid" },
  { title: "Business account verified", detail: "Ajoke Events · Abuja", time: "1 hr ago", status: "Verified" },
];

const demoBusinesses = [
  { name: "Amaka Beauty Studio", owner: "Teni Adeyemi", email: "hello@amakabeauty.ng", location: "Lagos", status: "Active", created: "18 Jun 2026" },
  { name: "Kola Repairs", owner: "Kola Adebayo", email: "kola@repairs.ng", location: "Ibadan", status: "Active", created: "12 Jun 2026" },
  { name: "Ajoke Events", owner: "Ajoke Bello", email: "ajoke@events.ng", location: "Abuja", status: "Review", created: "10 Jun 2026" },
  { name: "Mira Beauty", owner: "Mira Okafor", email: "mira@beauty.ng", location: "Enugu", status: "Suspended", created: "02 Jun 2026" },
];

const demoPayments = [
  { reference: "PAY-40281", business: "Amaka Beauty Studio", customer: "Kola Repairs", amount: "₦85,000", status: "Paid", date: "Today, 10:21 AM" },
  { reference: "PAY-40280", business: "Ajoke Events", customer: "Mira Beauty", amount: "₦150,000", status: "Pending", date: "Today, 09:48 AM" },
  { reference: "PAY-40279", business: "Kola Repairs", customer: "Amaka Beauty Studio", amount: "₦42,500", status: "Failed", date: "Yesterday, 04:32 PM" },
];

const sections = [
  { id: "overview", label: "Overview", icon: "home" },
  { id: "businesses", label: "Businesses", icon: "building" },
  { id: "payments", label: "Payments", icon: "receipt" },
  { id: "operations", label: "Operations", icon: "settings" },
];

function AdminTable({ headers, children }) {
  return (
    <div className="admin-table-scroll">
      <table className="admin-table">
        <thead><tr>{headers.map((header) => <th key={header}>{header}</th>)}</tr></thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

function EmptyAdminData({ copy }) {
  return <div className="admin-empty-state">{copy}</div>;
}

export default function AdminDashboardPage() {
  const { user, logout, isDemoSession, apiConfigured } = useAuth();
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState("");
  const [section, setSection] = useState("overview");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All statuses");

  useEffect(() => {
    document.title = `${sections.find((item) => item.id === section)?.label || "Overview"} — Sanwoo Admin`;
  }, [section]);

  async function handleLogout() {
    setLogoutError("");
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      setLogoutError(error.message);
    }
  }

  const visibleBusinesses = useMemo(() => demoBusinesses.filter((business) => {
    const matchesSearch = `${business.name} ${business.owner} ${business.email} ${business.location}`.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "All statuses" || business.status === statusFilter;
    return matchesSearch && matchesStatus;
  }), [search, statusFilter]);

  const visiblePayments = useMemo(() => demoPayments.filter((payment) => {
    const matchesSearch = `${payment.reference} ${payment.business} ${payment.customer} ${payment.amount}`.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "All statuses" || payment.status === statusFilter;
    return matchesSearch && matchesStatus;
  }), [search, statusFilter]);

  function changeSection(nextSection) {
    setSection(nextSection);
    setSearch("");
    setStatusFilter("All statuses");
  }

  function renderOverview() {
    return (
      <>
        <section className="admin-metrics" aria-label="Platform metrics">
          {demoMetrics.map((metric) => (
            <article className="admin-metric-card" key={metric.label}>
              <span className="admin-metric-icon"><AppIcon name={metric.icon} size={18} /></span>
              <span className="admin-metric-label">{metric.label}</span>
              <strong>{isDemoSession ? metric.value : "—"}</strong>
              <small>{isDemoSession ? metric.change : "Awaiting live data"}</small>
            </article>
          ))}
        </section>

        <section className="admin-activity">
          <div className="admin-section-heading"><div><p className="admin-eyebrow">PLATFORM PULSE</p><h2>Recent activity</h2></div><span>{isDemoSession ? "Sample activity" : "No live feed"}</span></div>
          {isDemoSession ? (
            <div className="admin-activity-list">
              {demoActivity.map((item) => (
                <article className="admin-activity-row" key={item.title}>
                  <span className="admin-activity-mark"><AppIcon name={item.status === "Paid" ? "check" : "building"} size={16} /></span>
                  <span className="admin-activity-copy"><strong>{item.title}</strong><small>{item.detail}</small></span>
                  <span className={`admin-activity-status admin-activity-status--${item.status.toLowerCase()}`}>{item.status}</span>
                  <time>{item.time}</time>
                </article>
              ))}
            </div>
          ) : (
            <EmptyAdminData copy="Admin activity is not connected yet." />
          )}
        </section>
      </>
    );
  }

  function renderBusinesses() {
    return (
      <section className="admin-data-section">
        <div className="admin-data-toolbar">
          <label className="admin-search"><AppIcon name="search" size={16} /><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search businesses" aria-label="Search businesses" /></label>
          <label className="admin-filter-label"><span className="visually-hidden">Filter businesses by status</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>All statuses</option><option>Active</option><option>Review</option><option>Suspended</option></select></label>
        </div>
        {isDemoSession ? (
          <AdminTable headers={["Business", "Owner", "Location", "Status", "Joined"]}>
            {visibleBusinesses.map((business) => (
              <tr key={business.email}>
                <td><strong>{business.name}</strong><small>{business.email}</small></td>
                <td>{business.owner}</td>
                <td>{business.location}</td>
                <td><span className={`admin-table-status admin-table-status--${business.status.toLowerCase()}`}>{business.status}</span></td>
                <td>{business.created}</td>
              </tr>
            ))}
            {!visibleBusinesses.length && <tr><td className="admin-no-results" colSpan="5">No businesses match your search.</td></tr>}
          </AdminTable>
        ) : <EmptyAdminData copy="Business management will be available when the admin API is connected." />}
      </section>
    );
  }

  function renderPayments() {
    return (
      <section className="admin-data-section">
        <div className="admin-data-toolbar">
          <label className="admin-search"><AppIcon name="search" size={16} /><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search payments" aria-label="Search payments" /></label>
          <label className="admin-filter-label"><span className="visually-hidden">Filter payments by status</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>All statuses</option><option>Paid</option><option>Pending</option><option>Failed</option></select></label>
        </div>
        {isDemoSession ? (
          <AdminTable headers={["Reference", "Business", "Customer", "Amount", "Status", "Date"]}>
            {visiblePayments.map((payment) => (
              <tr key={payment.reference}>
                <td><strong>{payment.reference}</strong></td>
                <td>{payment.business}</td>
                <td>{payment.customer}</td>
                <td><strong>{payment.amount}</strong></td>
                <td><span className={`admin-table-status admin-table-status--${payment.status.toLowerCase()}`}>{payment.status}</span></td>
                <td>{payment.date}</td>
              </tr>
            ))}
            {!visiblePayments.length && <tr><td className="admin-no-results" colSpan="6">No payments match your search.</td></tr>}
          </AdminTable>
        ) : (
          <AdminPaymentsTable search={search} statusFilter={statusFilter} apiConfigured={apiConfigured} />
        )}
      </section>
    );
  }

  function renderOperations() {
    const services = [
      { name: "Payments provider", detail: "Payment processing and settlement", status: isDemoSession ? "Demo mode" : "Not connected" },
      { name: "Email delivery", detail: "Invoice and account notifications", status: "Not connected" },
      { name: "Platform API", detail: "Admin data and business management", status: isDemoSession ? "Preview only" : "Not connected" },
    ];
    return (
      <>
        <PaymentGatewaySettings />
        <section className="admin-operations-grid" aria-label="Platform integrations">
          {services.map((service) => (
            <article className="admin-operation-card" key={service.name}>
              <span className="admin-operation-icon"><AppIcon name="settings" size={17} /></span>
              <div><strong>{service.name}</strong><small>{service.detail}</small></div>
              <span className="admin-operation-status">{service.status}</span>
            </article>
          ))}
          <p className="admin-operations-note">These indicators describe the current preview only. Configure integrations on the server before handling real payments or customer data.</p>
        </section>
      </>
    );
  }

  const sectionLabel = sections.find((item) => item.id === section)?.label || "Overview";

  return (
    <div className="admin-console">
      <header className="admin-header">
        <Link className="admin-brand" to="/" aria-label="Sanwoo home">
          <BrandLogo className="admin-brand__logo" alt="" />
          <small>PLATFORM</small>
        </Link>
        <div className="admin-header__account">
          <span className="admin-avatar">{user?.name?.slice(0, 2).toUpperCase() || "SA"}</span>
          <span className="admin-header__user"><strong>{user?.name || "Platform admin"}</strong><small>Administrator</small></span>
          <button type="button" className="admin-signout" onClick={handleLogout}>Sign out</button>
        </div>
      </header>

      <div className="admin-layout">
        <aside className="admin-sidebar">
          <p>PLATFORM</p>
          {sections.map((item) => (
            <button type="button" className={`admin-sidebar__item ${section === item.id ? "is-active" : ""}`} key={item.id} onClick={() => changeSection(item.id)} aria-current={section === item.id ? "page" : undefined}>
              <AppIcon name={item.icon} size={17} /> {item.label}
            </button>
          ))}
          <div className="admin-sidebar__footer">
            <span className="admin-status-dot" />
            {isDemoSession ? "Preview account" : "Admin account"}
          </div>
        </aside>

        <main className="admin-main">
          <div className="admin-heading">
            <div>
              <p className="admin-eyebrow">{section === "overview" ? "PLATFORM OVERVIEW" : `PLATFORM · ${sectionLabel.toUpperCase()}`}</p>
              <h1>{section === "overview" ? `Good day, ${user?.name?.split(/\s+/)[0] || "Admin"}.` : sectionLabel}</h1>
              <p>{section === "overview" ? "Here’s what’s happening across Sanwoo." : `Review ${sectionLabel.toLowerCase()} across the Sanwoo platform.`}</p>
            </div>
            <time>{new Date().toLocaleDateString("en-NG", { weekday: "long", day: "numeric", month: "long" })}</time>
          </div>

          <p className="admin-demo-notice">{isDemoSession ? "Preview data · Sample records only. No live platform activity or payment processing." : "Platform data will appear when the admin API is connected."}</p>

          {section === "overview" && renderOverview()}
          {section === "businesses" && renderBusinesses()}
          {section === "payments" && renderPayments()}
          {section === "operations" && renderOperations()}

          {logoutError && <p className="form-error" role="alert">{logoutError}</p>}
        </main>
      </div>
    </div>
  );
}
