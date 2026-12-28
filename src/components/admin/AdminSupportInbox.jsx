import { useEffect, useMemo, useState } from "react";
import { adminApi } from "../../api/adminApi.js";
import AppIcon from "../ui/AppIcon.jsx";

const ticketStatuses = {
  open: "Open",
  in_progress: "In progress",
  resolved: "Resolved",
};

function updateTicketList(setTickets, updated) {
  setTickets((current) => current.map((ticket) => ticket.id === updated.id ? updated : ticket));
}

export default function AdminSupportInbox({ search, statusFilter, apiConfigured }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(apiConfigured);
  const [error, setError] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [reply, setReply] = useState("");
  const [savingStatus, setSavingStatus] = useState(false);
  const [sendingReply, setSendingReply] = useState(false);

  useEffect(() => {
    if (!apiConfigured) return undefined;
    let active = true;
    adminApi.supportTickets()
      .then((result) => {
        if (active) setTickets(result);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [apiConfigured]);

  const visibleTickets = useMemo(() => tickets.filter((ticket) => {
    const text = `${ticket.ticketNumber} ${ticket.subject} ${ticket.requesterName} ${ticket.requesterEmail} ${ticket.businessName} ${ticket.category}`.toLowerCase();
    const statusValue = { Open: "open", "In progress": "in_progress", Resolved: "resolved" }[statusFilter];
    return text.includes(search.toLowerCase())
      && (statusFilter === "All statuses" || ticket.status === statusValue);
  }), [tickets, search, statusFilter]);
  const selectedTicket = visibleTickets.find((ticket) => ticket.id === selectedId) || visibleTickets[0];

  async function changeStatus(status) {
    if (!selectedTicket || status === selectedTicket.status) return;
    setError("");
    setSavingStatus(true);
    try {
      const updated = await adminApi.updateSupportTicket(selectedTicket.id, status);
      updateTicketList(setTickets, updated);
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSavingStatus(false);
    }
  }

  async function sendReply(event) {
    event.preventDefault();
    if (!selectedTicket || !reply.trim()) return;
    setError("");
    setSendingReply(true);
    try {
      const updated = await adminApi.replyToSupportTicket(selectedTicket.id, reply.trim());
      updateTicketList(setTickets, updated);
      setReply("");
    } catch (replyError) {
      setError(replyError.message);
    } finally {
      setSendingReply(false);
    }
  }

  if (!apiConfigured) return <div className="admin-empty-state">Connect the admin API to access support tickets.</div>;
  if (loading) return <div className="admin-empty-state" role="status">Loading support inbox…</div>;
  if (error && tickets.length === 0) return <div className="admin-empty-state" role="alert">{error}</div>;

  return (
    <div className="admin-support-layout">
      {error && <p className="admin-table-error admin-support-error" role="alert">{error}</p>}
      <div className="admin-support-list" aria-label="Support requests">
        {visibleTickets.map((ticket) => (
          <button
            className={`admin-support-ticket ${selectedTicket?.id === ticket.id ? "is-selected" : ""}`}
            key={ticket.id}
            type="button"
            onClick={() => setSelectedId(ticket.id)}
          >
            <span className="admin-support-ticket__top"><strong>{ticket.ticketNumber}</strong><span className={`support-ticket-status support-ticket-status--${ticket.status}`}>{ticketStatuses[ticket.status]}</span></span>
            <strong className="admin-support-ticket__subject">{ticket.subject}</strong>
            <small>{ticket.requesterName} · {ticket.businessName}</small>
            <small>{new Date(ticket.updatedAt).toLocaleDateString("en-NG")}</small>
          </button>
        ))}
        {!visibleTickets.length && <div className="admin-empty-state">{tickets.length ? "No requests match these filters." : "No support requests have been submitted."}</div>}
      </div>

      {selectedTicket ? (
        <section className="admin-support-detail" aria-label={`Support ticket ${selectedTicket.ticketNumber}`}>
          <header className="admin-support-detail__header">
            <div><p className="admin-eyebrow">{selectedTicket.ticketNumber} · {selectedTicket.category}</p><h2>{selectedTicket.subject}</h2><p>{selectedTicket.requesterName} · {selectedTicket.requesterEmail} · {selectedTicket.businessName}</p><p className="admin-support-delivery">Ticket email: support {selectedTicket.supportEmailStatus}, requester {selectedTicket.requesterEmailStatus}</p></div>
            <label className="admin-support-status-field">Status
              <select value={selectedTicket.status} onChange={(event) => changeStatus(event.target.value)} disabled={savingStatus}>
                <option value="open">Open</option>
                <option value="in_progress">In progress</option>
                <option value="resolved">Resolved</option>
              </select>
            </label>
          </header>
          <div className="admin-support-messages">
            {selectedTicket.messages.map((message) => (
              <article className={`admin-support-message admin-support-message--${message.senderRole}`} key={message.id}>
                <header><strong>{message.senderName}</strong><time>{new Date(message.createdAt).toLocaleString("en-NG")}</time></header>
                <p>{message.body}</p>
                {message.senderRole === "admin" && <small>Email {message.emailStatus === "sent" ? "sent" : message.emailStatus === "failed" ? "failed" : "not configured"}</small>}
              </article>
            ))}
          </div>
          <form className="admin-support-reply" onSubmit={sendReply}>
            <label className="admin-support-status-field" htmlFor="support-reply">Reply to requester</label>
            <textarea id="support-reply" rows={4} maxLength={5000} value={reply} onChange={(event) => setReply(event.target.value)} placeholder="Write a helpful response. The reply is saved to this ticket and emailed when SMTP is configured." disabled={sendingReply} />
            <button type="submit" className="app-button app-button--primary" disabled={sendingReply || reply.trim().length < 2}>{sendingReply ? "Sending reply…" : <><AppIcon name="arrow" size={14} /> Send reply</>}</button>
          </form>
        </section>
      ) : (
        <div className="admin-support-detail admin-empty-state">Select a support request to view its conversation.</div>
      )}
    </div>
  );
}
