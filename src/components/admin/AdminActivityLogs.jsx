import { useEffect, useState } from "react";
import { adminApi } from "../../api/adminApi.js";

function formatTimestamp(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" });
}

export default function AdminActivityLogs({ category, apiConfigured, isDemoSession, search }) {
  const [result, setResult] = useState({ category: null, logs: [], error: "" });

  useEffect(() => {
    if (!apiConfigured || isDemoSession) return undefined;
    let active = true;
    adminApi.activityLogs(category)
      .then((result) => {
        if (active) setResult({ category, logs: result, error: "" });
      })
      .catch((requestError) => {
        if (active) setResult({ category, logs: [], error: requestError.message });
      });
    return () => { active = false; };
  }, [apiConfigured, category, isDemoSession]);

  const loading = result.category !== category;
  const logs = result.category === category ? result.logs : [];
  const error = result.category === category ? result.error : "";
  const visibleLogs = logs.filter((log) => (
    `${log.ipAddress} ${log.actorName} ${log.actorEmail} ${log.action} ${log.method} ${log.path} ${log.statusCode}`
      .toLowerCase()
      .includes(search.trim().toLowerCase())
  ));

  if (!apiConfigured || isDemoSession) {
    return <div className="admin-empty-state">Connect the live admin account to view request and activity logs. Preview activity is not stored.</div>;
  }
  if (loading) return <div className="admin-empty-state" role="status">Loading activity logs…</div>;
  if (error && !logs.length) return <div className="admin-empty-state" role="alert">{error}</div>;

  return (
    <>
      {error && <p className="admin-table-error" role="alert">{error}</p>}
      <div className="admin-activity-log-note">IP addresses and activity records are retained for one year. Query strings, request bodies, passwords, and payment credentials are not stored.</div>
      <div className="admin-table-scroll">
        <table className="admin-table admin-logs-table">
          <thead><tr><th>Date / time</th><th>User</th><th>Activity</th><th>Request</th><th>Status</th><th>IP address</th></tr></thead>
          <tbody>
            {visibleLogs.map((log) => (
              <tr key={log.id}>
                <td><time>{formatTimestamp(log.createdAt)}</time></td>
                <td>{log.actorName || (category === "payer" ? "Payer / visitor" : "Unauthenticated")}{log.actorEmail && <small>{log.actorEmail}</small>}</td>
                <td><strong>{log.action}</strong></td>
                <td><span className="admin-log-request">{log.method} {log.path}</span></td>
                <td><span className={`admin-table-status ${log.statusCode >= 400 ? "admin-table-status--failed" : "admin-table-status--success"}`}>{log.statusCode}</span></td>
                <td><code>{log.ipAddress}</code></td>
              </tr>
            ))}
            {!visibleLogs.length && <tr><td className="admin-no-results" colSpan="6">No activity records found.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
