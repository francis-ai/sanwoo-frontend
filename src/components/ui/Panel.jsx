export default function Panel({ title, children, className = "" }) {
  return <section className={`app-panel ${className}`}>{title && <h2 className="app-panel__title">{title}</h2>}{children}</section>;
}
