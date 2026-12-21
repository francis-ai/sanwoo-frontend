export default function DataState({ loading, error, onRetry }) {
  if (loading) return <div className="data-state" role="status">Loading workspace data…</div>;
  if (!error) return null;
  return (
    <div className="data-state data-state--error" role="alert">
      <strong>We couldn’t load your workspace.</strong>
      <span>{error.message}</span>
      <button type="button" className="app-button app-button--outline" onClick={onRetry}>Try again</button>
    </div>
  );
}
