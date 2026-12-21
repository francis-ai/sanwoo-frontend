import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth.js";
import AppIcon from "../components/ui/AppIcon.jsx";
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

export default function AdminDashboardPage() {
  const { user, logout, isDemoSession } = useAuth();
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState("");

  useEffect(() => {
    document.title = "Platform overview — Sanwoo";
  }, []);

  async function handleLogout() {
    setLogoutError("");
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      setLogoutError(error.message);
    }
  }

  return (
    <div className="admin-console">
      <header className="admin-header">
        <Link className="admin-brand" to="/" aria-label="Sanwoo home">
          <img src="/sanwoo-mark.svg" alt="" />
          <span>sanwoo<small>PLATFORM</small></span>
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
          <div className="admin-sidebar__item is-active"><AppIcon name="home" size={17} /> Overview</div>
          <div className="admin-sidebar__item"><AppIcon name="building" size={17} /> Businesses</div>
          <div className="admin-sidebar__item"><AppIcon name="receipt" size={17} /> Payments</div>
          <div className="admin-sidebar__item"><AppIcon name="settings" size={17} /> Operations</div>
          <div className="admin-sidebar__footer">
            <span className="admin-status-dot" />
            {isDemoSession ? "Development account" : "Admin account"}
          </div>
        </aside>

        <main className="admin-main">
          <div className="admin-heading">
            <div>
              <p className="admin-eyebrow">PLATFORM OVERVIEW</p>
              <h1>Good day, {user?.name?.split(/\s+/)[0] || "Admin"}.</h1>
              <p>Here’s what’s happening across Sanwoo.</p>
            </div>
            <time>{new Date().toLocaleDateString("en-NG", { weekday: "long", day: "numeric", month: "long" })}</time>
          </div>

          {isDemoSession ? (
            <p className="admin-demo-notice">Development data · Sample metrics only, not live platform activity.</p>
          ) : (
            <p className="admin-demo-notice">Platform analytics will appear when the admin API is connected.</p>
          )}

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
              <div className="admin-empty-state">Admin activity is not connected yet.</div>
            )}
          </section>

          {logoutError && <p className="form-error" role="alert">{logoutError}</p>}
        </main>
      </div>
    </div>
  );
}
