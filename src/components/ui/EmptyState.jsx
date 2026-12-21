import AppIcon from "./AppIcon.jsx";

export default function EmptyState({ title, copy }) {
  return <div className="empty-state"><span className="empty-state__icon"><AppIcon name="search" size={23} /></span><strong>{title}</strong><p>{copy}</p></div>;
}
