import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth.js";
import { useWorkspaceData } from "../../context/useWorkspaceData.js";
import AppIcon from "../ui/AppIcon.jsx";
import BrandLogo from "../ui/BrandLogo.jsx";
import DataState from "../ui/DataState.jsx";
import "./WorkspaceLayout.css";

const navigation = [
  { id: "dashboard", label: "Dashboard", icon: "home" },
  { id: "invoices", label: "Invoices", icon: "receipt" },
  { id: "customers", label: "Customers", icon: "users" },
  { id: "profile", label: "Profile", icon: "building" },
  { id: "settings", label: "Settings", icon: "settings" },
  { id: "notifications", label: "Notifications", icon: "bell" },
  { id: "support", label: "Support", icon: "help" },
];

const pageTitles = {
  dashboard: "Dashboard",
  invoices: "Invoices",
  customers: "Customers",
  profile: "Business profile",
  settings: "Business settings",
  notifications: "Notifications",
  support: "Support",
  new: "Create invoice",
};

function getCurrentPage(pathname, basePath) {
  const suffix = pathname.slice(basePath.length).replace(/^\/+|\/+$/g, "");
  if (suffix.startsWith("invoices/")) return suffix.endsWith("/new") ? "new" : "invoices";
  return pageTitles[suffix] ? suffix : "dashboard";
}

export default function WorkspaceLayout({ localData = false }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { message, loading, error, refresh, notify } = useWorkspaceData();
  const [moreOpenForPath, setMoreOpenForPath] = useState(null);
  const basePath = localData ? "" : "/app";
  const currentPage = getCurrentPage(pathname, basePath);
  const pageTitle = currentPage === "new" ? "Create invoice" : pageTitles[currentPage] || "Dashboard";
  const businessName = localData ? user?.businessName || "Amaka Beauty Studio" : user?.businessName || "Business workspace";
  const userName = localData ? user?.name || "Teni" : user?.name || "Account";
  const visibleNavigation = navigation;
  const mobileMoreNavigation = visibleNavigation.filter((item) => ["settings", "notifications", "support"].includes(item.id));

  useEffect(() => {
    document.title = `${pageTitle} — Sanwoo`;
  }, [pageTitle]);

  async function handleLogout() {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (logoutError) {
      notify(`Could not sign out: ${logoutError.message}`);
    }
  }

  return (
    <div className="business-app">
      <aside className="app-sidebar">
        <Link className="app-brand" to="/" aria-label="Sanwoo landing page"><BrandLogo className="app-brand__logo" alt="" /></Link>
        <p className="app-sidebar__label">Business workspace</p>
        <nav className="app-nav" aria-label="Business workspace">
          {visibleNavigation.map((item) => {
            const to = item.id === "dashboard" ? `${basePath}/dashboard` : `${basePath}/${item.id}`;
            const isCurrent = currentPage === item.id || (item.id === "invoices" && currentPage === "new");
            return (
              <NavLink className={`app-nav__item ${isCurrent ? "is-active" : ""}`} key={item.id} to={to} aria-current={isCurrent ? "page" : undefined}>
                <AppIcon name={item.icon} size={17} /><span>{item.label}</span>
                {item.id === "notifications" && <span className="nav-unread" aria-label="2 unread notifications" />}
              </NavLink>
            );
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="business-mini-avatar">AB</div>
          <div><strong>{businessName}</strong><small>Business account</small></div>
          {(user || !localData) && <button className="sidebar-signout" type="button" onClick={handleLogout}>Sign out</button>}
        </div>
      </aside>

      <div className="app-main">
        <header className="app-topbar">
          <Link className="mobile-brand" to={`${basePath}/dashboard`} aria-label="Sanwoo dashboard"><BrandLogo className="app-brand__logo" alt="" /></Link>
          <span className="topbar-title">{pageTitle}</span>
          <div className="topbar-right">
            <span className="topbar-business">{businessName}</span>
            {localData && <Link className="topbar-notifications" aria-label="Open notifications" to={`${basePath}/notifications`}><AppIcon name="bell" /></Link>}
            <span className="topbar-avatar">{userName.slice(0, 2).toUpperCase()}</span>
            <span className="topbar-user">{userName}</span>
          </div>
        </header>

        <main className="app-content">
          {loading || error ? <DataState loading={loading} error={error} onRetry={refresh} /> : <Outlet context={{ basePath, localData }} />}
        </main>
      </div>

      <nav className={`mobile-bottom-nav ${localData ? "" : "mobile-bottom-nav--secure"}`} aria-label="Mobile navigation">
        {visibleNavigation.slice(0, 3).map((item) => {
          const to = `${basePath}/${item.id}`;
          return <NavLink end className={`mobile-nav-link ${currentPage === item.id ? "is-active" : ""}`} key={item.id} to={to}><AppIcon name={item.icon} size={19} /><span>{item.id === "dashboard" ? "Home" : item.label}</span></NavLink>;
        })}
        <NavLink className={`mobile-nav-link ${currentPage === "profile" ? "is-active" : ""}`} to={`${basePath}/profile`}><AppIcon name="building" size={19} /><span>Profile</span></NavLink>
        <div className="mobile-more">
          {moreOpenForPath === pathname && <button className="mobile-more__backdrop" type="button" aria-label="Close more navigation" onClick={() => setMoreOpenForPath(null)} />}
          {moreOpenForPath === pathname && (
            <nav className="mobile-more__menu" id="mobile-more-menu" aria-label="More navigation">
              {mobileMoreNavigation.map((item) => (
                <NavLink className={`mobile-more__link ${currentPage === item.id ? "is-active" : ""}`} key={item.id} to={`${basePath}/${item.id}`} onClick={() => setMoreOpenForPath(null)}>
                  <AppIcon name={item.icon} size={17} />
                  <span>{item.label}</span>
                  {item.id === "notifications" && <span className="mobile-more__unread">2</span>}
                </NavLink>
              ))}
              {(user || !localData) && (
                <button type="button" className="mobile-more__link mobile-more__signout" onClick={handleLogout}>Sign out</button>
              )}
            </nav>
          )}
          <button type="button" className={`mobile-nav-link mobile-more__trigger ${["settings", "notifications", "support"].includes(currentPage) ? "is-active" : ""}`} aria-expanded={moreOpenForPath === pathname} aria-controls="mobile-more-menu" aria-haspopup="true" onClick={() => setMoreOpenForPath(moreOpenForPath === pathname ? null : pathname)}>
            <AppIcon name="more" size={19} /><span>More</span>
          </button>
        </div>
      </nav>

      {message && <div className="app-toast" role="status">{message}</div>}
    </div>
  );
}
