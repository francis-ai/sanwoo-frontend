import PageIntro from "../components/ui/PageIntro.jsx";
import Panel from "../components/ui/Panel.jsx";
import StatusBadge from "../components/ui/StatusBadge.jsx";

const notifications = [
  ["Payment received", "Kola Repairs paid invoice INV-1047.", "Today · 10:42 AM", "Paid"],
  ["Invoice overdue", "Invoice INV-1046 for Ajoke Events is past due.", "Yesterday · 9:15 AM", "Overdue"],
  ["New customer", "Amaka Beauty Studio was added to your customers.", "18 Jun · 2:20 PM", "Pending"],
];

export default function NotificationsPage() {
  return (
    <>
      <PageIntro title="Notifications" copy="Updates about your invoices and payments." />
      <Panel className="notification-list">
        {notifications.map(([title, copy, date, status]) => <article className="notification-row" key={title}><span className={`notification-dot notification-dot--${status.toLowerCase()}`} /><div><strong>{title}</strong><p>{copy}</p><small>{date}</small></div><StatusBadge status={status} /></article>)}
      </Panel>
    </>
  );
}
