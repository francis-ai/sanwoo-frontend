import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { notificationsApi } from "../api/notificationsApi.js";
import PageIntro from "../components/ui/PageIntro.jsx";
import Panel from "../components/ui/Panel.jsx";
import StatusBadge from "../components/ui/StatusBadge.jsx";

const sampleNotifications = [
  { id: "sample-payment", title: "Payment received", message: "Kola Repairs paid invoice INV-1047.", createdAt: "2026-12-28T10:42:00.000Z", status: "Paid", href: "/invoices/INV-1047" },
  { id: "sample-overdue", title: "Invoice overdue", message: "Invoice INV-1046 for Ajoke Events is past due.", createdAt: "2026-12-27T09:15:00.000Z", status: "Overdue", href: "/invoices/INV-1046" },
  { id: "sample-customer", title: "New customer", message: "Amaka Beauty Studio was added to your customers.", createdAt: "2026-12-18T14:20:00.000Z", status: "Pending", href: "/customers" },
];

function formatNotificationTime(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : date.toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" });
}

export default function NotificationsPage() {
  const { basePath, localData } = useOutletContext();
  const [notifications, setNotifications] = useState(localData ? sampleNotifications : []);
  const [loading, setLoading] = useState(!localData);
  const [error, setError] = useState("");

  useEffect(() => {
    if (localData) return undefined;
    let active = true;
    notificationsApi.list()
      .then((result) => {
        if (active) setNotifications(result);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [localData]);

  return (
    <>
      <PageIntro title="Notifications" copy="Updates about your invoices, payments, and customers." />
      {error && <p className="form-error" role="alert">{error}</p>}
      {loading ? (
        <Panel className="notification-list"><p className="notification-empty" role="status">Loading notifications…</p></Panel>
      ) : notifications.length ? (
        <Panel className="notification-list">
          {notifications.map((notification) => (
            <Link className="notification-row" key={notification.id} to={`${basePath}${notification.href}`}>
              <span className={`notification-dot notification-dot--${notification.status.toLowerCase()}`} />
              <div>
                <strong>{notification.title}</strong>
                <p>{notification.message}</p>
                <small>{formatNotificationTime(notification.createdAt)}</small>
              </div>
              <StatusBadge status={notification.status} />
            </Link>
          ))}
        </Panel>
      ) : (
        <Panel className="notification-list"><p className="notification-empty">You’re all caught up. New payment and invoice updates will appear here.</p></Panel>
      )}
      {localData && <p className="demo-note">Preview notifications are sample data and are not sent by email.</p>}
    </>
  );
}
