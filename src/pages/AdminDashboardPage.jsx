import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { adminApi } from "../api/adminApi.js";
import { useAuth } from "../context/useAuth.js";
import AppIcon from "../components/ui/AppIcon.jsx";
import BrandLogo from "../components/ui/BrandLogo.jsx";
import AdminPaymentsTable from "../components/admin/AdminPaymentsTable.jsx";
import AdminActivityLogs from "../components/admin/AdminActivityLogs.jsx";
import AdminSupportInbox from "../components/admin/AdminSupportInbox.jsx";
import PaymentGatewaySettings from "../components/admin/PaymentGatewaySettings.jsx";
import { formatNaira } from "../utils/formatCurrency.js";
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
  { id: "support", label: "Support inbox", icon: "help" },
  { id: "operations", label: "Operations", icon: "settings" },
];

const activitySections = [
  { id: "activity-business", category: "business", label: "Business users" },
  { id: "activity-payer", category: "payer", label: "Payers" },
  { id: "activity-admin", category: "admin", label: "Admins" },
];

function AdminCharts({ charts }) {
  if (!charts) return null;
  const activityRows = charts.activityByDay || [];
  const paymentRows = charts.paymentVolumeByDay || [];
  const maxActivity = Math.max(1, ...activityRows.map((row) => row.business + row.payer + row.admin));
  const maxVolume = Math.max(1, ...paymentRows.map((row) => Number(row.amount) || 0));
  const dayLabel = (value) => new Date(`${value}T00:00:00`).toLocaleDateString("en-NG", { weekday: "short" });

  return (
    <section className="admin-charts" aria-label="Platform activity charts">
      <article className="admin-chart-card">
        <header><div><p className="admin-eyebrow">LAST 7 DAYS</p><h2>Activity by account</h2></div></header>
        <div className="admin-chart-legend">
          <span><i className="admin-chart-legend__business" />Businesses</span>
          <span><i className="admin-chart-legend__payer" />Payers</span>
          <span><i className="admin-chart-legend__admin" />Admins</span>
        </div>
        <div className="admin-chart-bars" role="img" aria-label="Daily business, payer, and admin request counts">
          {activityRows.map((row) => {
            const total = row.business + row.payer + row.admin;
            const height = total ? Math.max(4, (total / maxActivity) * 100) : 2;
            return (
              <div className="admin-chart-column" key={row.date} aria-label={`${dayLabel(row.date)}: ${row.business} business, ${row.payer} payer, ${row.admin} admin`}>
                <div className="admin-chart-column__bar" style={{ height: `${height}%` }}>
                  {row.admin > 0 && <i className="admin-chart-segment admin-chart-segment--admin" style={{ flexGrow: row.admin }} />}
                  {row.payer > 0 && <i className="admin-chart-segment admin-chart-segment--payer" style={{ flexGrow: row.payer }} />}
                  {row.business > 0 && <i className="admin-chart-segment admin-chart-segment--business" style={{ flexGrow: row.business }} />}
                </div>
                <small>{dayLabel(row.date)}</small>
              </div>
            );
          })}
          {!activityRows.length && <span className="admin-chart-empty">No activity data yet.</span>}
        </div>
      </article>
      <article className="admin-chart-card">
        <header><div><p className="admin-eyebrow">LAST 7 DAYS</p><h2>Successful payments</h2></div></header>
        <div className="admin-chart-bars admin-chart-bars--volume" role="img" aria-label="Successful payment totals by day">
          {paymentRows.map((row) => {
            const amount = Number(row.amount) || 0;
            const height = amount ? Math.max(4, (amount / maxVolume) * 100) : 2;
            return (
              <div className="admin-chart-column" key={row.date} aria-label={`${dayLabel(row.date)}: ${formatNaira(amount)} from ${row.count} payments`}>
                <div className="admin-chart-column__bar"><i className="admin-chart-volume-bar" style={{ height: `${height}%` }} /></div>
                <small>{dayLabel(row.date)}</small>
              </div>
            );
          })}
          {!paymentRows.length && <span className="admin-chart-empty">No successful payments yet.</span>}
        </div>
      </article>
    </section>
  );
}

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

function formatActivityTime(value) {
  const date = new Date(value);
  const elapsedMinutes = Math.max(0, Math.floor((Date.now() - date.getTime()) / 60000));
  if (!Number.isFinite(date.getTime())) return "";
  if (elapsedMinutes < 1) return "Just now";
  if (elapsedMinutes < 60) return `${elapsedMinutes} min ago`;
  const elapsedHours = Math.floor(elapsedMinutes / 60);
  if (elapsedHours < 24) return `${elapsedHours} hr ago`;
  return date.toLocaleDateString("en-NG", { day: "numeric", month: "short" });
}

function formatJoinedDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isFinite(date.getTime())
    ? date.toLocaleDateString("en-NG", { day: "2-digit", month: "short", year: "numeric" })
    : "—";
}

export default function AdminDashboardPage() {
  const { user, logout, isDemoSession, apiConfigured } = useAuth();
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState("");
  const [section, setSection] = useState("overview");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [selectedDemoPayment, setSelectedDemoPayment] = useState(null);
  const [overview, setOverview] = useState({ data: null, error: "" });
  const [businesses, setBusinesses] = useState({ data: [], error: "", loaded: false });
  const [gatewaySettings, setGatewaySettings] = useState(null);

  useEffect(() => {
    document.title = `${sections.find((item) => item.id === section)?.label || "Overview"} — Sanwoo Admin`;
  }, [section]);

  useEffect(() => {
    if (!apiConfigured || isDemoSession) return undefined;
    let active = true;

    if (section === "overview") {
      adminApi.summary()
        .then((data) => {
          if (active) setOverview({ data, error: "" });
        })
        .catch((error) => {
          if (active) setOverview((current) => ({ ...current, error: error.message }));
        });
    } else if (section === "businesses") {
      adminApi.businesses()
        .then((data) => {
          if (active) setBusinesses({ data, error: "", loaded: true });
        })
        .catch((error) => {
          if (active) setBusinesses((current) => ({ ...current, error: error.message, loaded: true }));
        });
    } else if (section === "operations") {
      adminApi.paymentSettings()
        .then((data) => {
          if (active) setGatewaySettings(data);
        })
        .catch(() => {
          if (active) setGatewaySettings(null);
        });
    }

    return () => { active = false; };
  }, [apiConfigured, isDemoSession, section]);

  async function handleLogout() {
    setLogoutError("");
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      setLogoutError(error.message);
    }
  }

  const businessRecords = isDemoSession ? demoBusinesses : businesses.data;
  const overviewLoading = apiConfigured && !isDemoSession && section === "overview" && !overview.data && !overview.error;
  const businessesLoading = apiConfigured && !isDemoSession && section === "businesses" && !businesses.loaded;
  const visibleBusinesses = useMemo(() => businessRecords.filter((business) => {
    const matchesSearch = `${business.name} ${business.owner} ${business.email} ${business.location}`.toLowerCase().includes(search.toLowerCase());
    const businessStatus = business.payoutStatus || business.status;
    const matchesStatus = statusFilter === "All statuses" || businessStatus === statusFilter;
    return matchesSearch && matchesStatus;
  }), [businessRecords, search, statusFilter]);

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
    const liveMetrics = overview.data?.metrics;
    const charts = isDemoSession ? {
      activityByDay: [
        { date: "2026-12-22", business: 4, payer: 8, admin: 2 },
        { date: "2026-12-23", business: 5, payer: 11, admin: 2 },
        { date: "2026-12-24", business: 3, payer: 7, admin: 1 },
        { date: "2026-12-25", business: 2, payer: 6, admin: 1 },
        { date: "2026-12-26", business: 6, payer: 15, admin: 3 },
        { date: "2026-12-27", business: 4, payer: 12, admin: 2 },
        { date: "2026-12-28", business: 7, payer: 19, admin: 3 },
      ],
      paymentVolumeByDay: [
        { date: "2026-12-22", amount: 64000, count: 4 },
        { date: "2026-12-23", amount: 89000, count: 5 },
        { date: "2026-12-24", amount: 43000, count: 3 },
        { date: "2026-12-25", amount: 0, count: 0 },
        { date: "2026-12-26", amount: 102000, count: 6 },
        { date: "2026-12-27", amount: 74000, count: 4 },
        { date: "2026-12-28", amount: 128000, count: 8 },
      ],
    } : overview.data?.charts;
    const metrics = isDemoSession ? demoMetrics : liveMetrics ? [
      { label: "Business accounts", value: liveMetrics.businessAccounts.value.toLocaleString("en-NG"), change: `${liveMetrics.businessAccounts.thisMonth} joined this month`, icon: "building" },
      { label: "Invoices created", value: liveMetrics.invoicesCreated.value.toLocaleString("en-NG"), change: `${liveMetrics.invoicesCreated.thisMonth} created this month`, icon: "receipt" },
      { label: "Payment volume", value: formatNaira(liveMetrics.paymentVolume.value), change: `${formatNaira(liveMetrics.paymentVolume.thisMonth)} this month`, icon: "arrow" },
      { label: "Successful payments", value: `${Number(liveMetrics.successfulPayments.rate).toLocaleString("en-NG", { maximumFractionDigits: 1 })}%`, change: `${liveMetrics.successfulPayments.count} confirmed · ${liveMetrics.successfulPayments.failedCount} failed`, icon: "check" },
    ] : [];
    const activity = isDemoSession ? demoActivity : overview.data?.recentActivity || [];

    return (
      <>
        {!isDemoSession && overviewLoading ? <EmptyAdminData copy="Loading live platform metrics…" />
          : overview.error && !overview.data ? <p className="form-error" role="alert">{overview.error}</p>
            : !isDemoSession && !overview.data ? <EmptyAdminData copy="No platform metrics are available yet." />
              : <section className="admin-metrics" aria-label="Platform metrics">
          {metrics.map((metric) => (
            <article className="admin-metric-card" key={metric.label}>
              <span className="admin-metric-icon"><AppIcon name={metric.icon} size={18} /></span>
              <span className="admin-metric-label">{metric.label}</span>
              <strong>{metric.value}</strong>
              <small>{metric.change}</small>
            </article>
          ))}
        </section>}

        {(!isDemoSession && overviewLoading) ? <EmptyAdminData copy="Loading activity charts…" /> : <AdminCharts charts={charts} />}

        <section className="admin-activity">
          <div className="admin-section-heading"><div><p className="admin-eyebrow">PLATFORM PULSE</p><h2>Recent activity</h2></div><span>{isDemoSession ? "Sample activity" : "Live activity"}</span></div>
          {!isDemoSession && overviewLoading ? (
            <EmptyAdminData copy="Loading recent activity…" />
          ) : isDemoSession || overview.data ? (
            <div className="admin-activity-list">
              {activity.map((item) => (
                <article className="admin-activity-row" key={item.id || item.title}>
                  <span className="admin-activity-mark"><AppIcon name={item.kind === "payment" || item.status === "Paid" ? "check" : "building"} size={16} /></span>
                  <span className="admin-activity-copy"><strong>{item.title}</strong><small>{item.detail}</small></span>
                  <span className={`admin-activity-status admin-activity-status--${item.status.toLowerCase()}`}>{item.status}</span>
                  <time>{item.time || formatActivityTime(item.createdAt)}</time>
                </article>
              ))}
              {!activity.length && <EmptyAdminData copy="No recent platform activity." />}
            </div>
          ) : (
            <EmptyAdminData copy={overview.error || "Platform activity is unavailable."} />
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
          <label className="admin-filter-label"><span className="visually-hidden">Filter businesses by payout setup</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>All statuses</option>{isDemoSession ? <><option>Active</option><option>Review</option><option>Suspended</option></> : <><option>Verified</option><option>Not configured</option></>}</select></label>
        </div>
        {!isDemoSession && businessesLoading ? <EmptyAdminData copy="Loading business accounts…" />
          : !isDemoSession && businesses.error ? <p className="form-error" role="alert">{businesses.error}</p>
            : !isDemoSession && !apiConfigured ? <EmptyAdminData copy="Connect the admin API to view business accounts." />
              : <AdminTable headers={isDemoSession ? ["Business", "Owner", "Location", "Status", "Joined"] : ["Business", "Owner", "Contact", "Address", "Payout account", "Joined"]}>
                {visibleBusinesses.map((business) => (
                  <tr key={business.id || business.email}>
                    <td><strong>{business.name}</strong><small>{business.email}</small></td>
                    <td>{business.owner}</td>
                    {!isDemoSession && <td>{business.phone || business.email}</td>}
                    <td>{business.location || "—"}</td>
                    <td><span className={`admin-table-status admin-table-status--${isDemoSession ? business.status.toLowerCase() : business.payoutStatus === "Verified" ? "success" : "pending"}`}>{isDemoSession ? business.status : business.payoutStatus}</span></td>
                    <td>{isDemoSession ? business.created : formatJoinedDate(business.joinedAt)}</td>
                  </tr>
                ))}
                {!visibleBusinesses.length && <tr><td className="admin-no-results" colSpan={isDemoSession ? "5" : "6"}>{businesses.error ? "Could not load business accounts." : "No businesses match your search."}</td></tr>}
              </AdminTable>}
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
          <>
            <AdminTable headers={["Reference", "Business", "Customer", "Amount", "Status", "Date"]}>
              {visiblePayments.map((payment) => (
                <tr key={payment.reference}>
                  <td><button className="admin-payment-reference" type="button" onClick={() => setSelectedDemoPayment(payment)}>{payment.reference}</button></td>
                  <td>{payment.business}</td>
                  <td>{payment.customer}</td>
                  <td><strong>{payment.amount}</strong></td>
                  <td><span className={`admin-table-status admin-table-status--${payment.status.toLowerCase()}`}>{payment.status}</span></td>
                  <td>{payment.date}</td>
                </tr>
              ))}
              {!visiblePayments.length && <tr><td className="admin-no-results" colSpan="6">No payments match your search.</td></tr>}
            </AdminTable>
            {selectedDemoPayment && (
              <div className="admin-payment-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedDemoPayment(null); }}>
                <section className="admin-payment-modal" role="dialog" aria-modal="true" aria-labelledby="admin-demo-payment-detail-title">
                  <header>
                    <div><p className="admin-eyebrow">SAMPLE PAYMENT DETAIL</p><h2 id="admin-demo-payment-detail-title">{selectedDemoPayment.reference}</h2></div>
                    <button type="button" className="admin-payment-modal__close" aria-label="Close payment details" onClick={() => setSelectedDemoPayment(null)}>×</button>
                  </header>
                  <div className="admin-payment-modal__status"><span className={`admin-table-status admin-table-status--${selectedDemoPayment.status.toLowerCase()}`}>{selectedDemoPayment.status}</span></div>
                  <dl className="admin-payment-details">
                    <div><dt>Amount</dt><dd>{selectedDemoPayment.amount}</dd></div>
                    <div><dt>Business</dt><dd>{selectedDemoPayment.business}</dd></div>
                    <div><dt>Customer</dt><dd>{selectedDemoPayment.customer}</dd></div>
                    <div><dt>Payment reference</dt><dd>{selectedDemoPayment.reference}</dd></div>
                    <div><dt>Recorded</dt><dd>{selectedDemoPayment.date}</dd></div>
                  </dl>
                </section>
              </div>
            )}
          </>
        ) : (
          <AdminPaymentsTable search={search} statusFilter={statusFilter} apiConfigured={apiConfigured} />
        )}
      </section>
    );
  }

  function renderOperations() {
    const activeProvider = gatewaySettings?.activeProvider;
    const activeMode = gatewaySettings?.activeMode || "test";
    const providerSettings = activeProvider && gatewaySettings?.providers?.[activeProvider];
    const providerConfigured = typeof providerSettings === "boolean"
      ? providerSettings
      : Boolean(providerSettings?.[activeMode]);
    const services = [
      { name: "Payments provider", detail: "Payment processing and settlement", status: isDemoSession ? "Preview only" : providerConfigured ? `${activeProvider} ${activeMode} mode` : "Configure a provider" },
      { name: "Email delivery", detail: "Invoice and account notifications", status: "Not configured" },
      { name: "Platform API", detail: "Admin data and business management", status: isDemoSession ? "Preview only" : apiConfigured ? "Connected" : "Not connected" },
    ];
    return (
      <>
        <PaymentGatewaySettings onSettingsChange={setGatewaySettings} />
        <section className="admin-operations-grid" aria-label="Platform integrations">
          {services.map((service) => (
            <article className="admin-operation-card" key={service.name}>
              <span className="admin-operation-icon"><AppIcon name="settings" size={17} /></span>
              <div><strong>{service.name}</strong><small>{service.detail}</small></div>
              <span className="admin-operation-status">{service.status}</span>
            </article>
          ))}
          <p className="admin-operations-note">Payment credentials are stored by the backend. Email delivery is not integrated yet; payment transfers remain subject to provider balance and verification.</p>
        </section>
      </>
    );
  }

  function renderSupport() {
    return (
      <>
        <div className="admin-data-toolbar admin-support-toolbar">
          <label className="admin-search"><AppIcon name="search" size={16} /><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search support requests" aria-label="Search support requests" /></label>
          <label className="admin-filter-label"><span className="visually-hidden">Filter support requests by status</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>All statuses</option><option>Open</option><option>In progress</option><option>Resolved</option></select></label>
        </div>
        <AdminSupportInbox search={search} statusFilter={statusFilter} apiConfigured={apiConfigured} />
      </>
    );
  }

  const activeActivitySection = activitySections.find((item) => item.id === section);
  const sectionLabel = sections.find((item) => item.id === section)?.label || activeActivitySection?.label || "Overview";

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
          <details className="admin-activity-accordion" open={Boolean(activeActivitySection)}>
            <summary><AppIcon name="bell" size={17} /> Activity logs <span aria-hidden="true">⌄</span></summary>
            <div className="admin-activity-submenu">
              {activitySections.map((item) => (
                <button type="button" className={section === item.id ? "is-active" : ""} key={item.id} onClick={() => changeSection(item.id)}>
                  {item.label}
                </button>
              ))}
            </div>
          </details>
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

          <p className={`admin-demo-notice ${apiConfigured && !isDemoSession ? "admin-demo-notice--connected" : ""}`}>{isDemoSession ? "Preview data · Sample records only. No live platform activity or payment processing." : apiConfigured ? "Admin API connected · Displaying live platform records." : "Platform data will appear when the admin API is connected."}</p>

          {section === "overview" && renderOverview()}
          {section === "businesses" && renderBusinesses()}
          {section === "payments" && renderPayments()}
          {section === "support" && renderSupport()}
          {section === "operations" && renderOperations()}
          {activeActivitySection && (
            <section className="admin-data-section">
              <div className="admin-data-toolbar">
                <label className="admin-search"><AppIcon name="search" size={16} /><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={`Search ${activeActivitySection.label.toLowerCase()} activity`} aria-label={`Search ${activeActivitySection.label.toLowerCase()} activity`} /></label>
                <span className="admin-log-retention">1-year retention</span>
              </div>
              <AdminActivityLogs category={activeActivitySection.category} apiConfigured={apiConfigured} isDemoSession={isDemoSession} search={search} />
            </section>
          )}

          {logoutError && <p className="form-error" role="alert">{logoutError}</p>}
        </main>
      </div>
    </div>
  );
}
