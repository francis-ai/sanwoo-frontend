import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { supportApi } from "../api/supportApi.js";
import AppIcon from "../components/ui/AppIcon.jsx";
import PageIntro from "../components/ui/PageIntro.jsx";
import Panel from "../components/ui/Panel.jsx";

const initialForm = { subject: "", category: "payments", message: "" };

function ticketStatusLabel(status) {
  return {
    open: "Open",
    in_progress: "In progress",
    resolved: "Resolved",
  }[status] || status;
}

export default function SupportPage() {
  const { localData } = useOutletContext();
  const [tickets, setTickets] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(!localData);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [replies, setReplies] = useState({});
  const [replyingTo, setReplyingTo] = useState("");

  useEffect(() => {
    if (localData) return undefined;
    let active = true;
    supportApi.list()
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
  }, [localData]);

  function updateForm(key) {
    return (event) => setForm((current) => ({ ...current, [key]: event.target.value }));
  }

  async function submitTicket(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    setSubmitting(true);
    try {
      const result = await supportApi.create(form);
      setTickets((current) => [result.ticket, ...current]);
      setForm(initialForm);
      const supportMailSent = result.emailDelivery.support === "sent";
      const requesterMailSent = result.emailDelivery.requester === "sent";
      const mailNotice = supportMailSent && requesterMailSent
        ? "Email notifications were sent."
        : supportMailSent
          ? "Support received an email, but the requester confirmation could not be sent."
          : "Your request is saved in the support inbox. Email delivery is not configured or could not be completed.";
      setNotice(`Request ${result.ticket.ticketNumber} submitted. ${mailNotice}`);
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function submitReply(event, ticketId) {
    event.preventDefault();
    const message = replies[ticketId]?.trim();
    if (!message) return;
    setError("");
    setNotice("");
    setReplyingTo(ticketId);
    try {
      const ticket = await supportApi.reply(ticketId, message);
      setTickets((current) => current.map((item) => item.id === ticket.id ? ticket : item));
      setReplies((current) => ({ ...current, [ticketId]: "" }));
      setNotice(`Reply added to ${ticket.ticketNumber}.`);
    } catch (replyError) {
      setError(replyError.message);
    } finally {
      setReplyingTo("");
    }
  }

  return (
    <>
      <PageIntro title="Support" copy="We’re here to help you keep business moving." />
      <div className="support-grid">
        <Panel title="How can we help?" className="profile-panel">
          <p className="panel-copy">Find guidance for common invoice and payment questions.</p>
          <div className="support-topic"><AppIcon name="receipt" /><span><strong>Invoices &amp; payment links</strong><small>Create, share, and manage invoices.</small></span><span>›</span></div>
          <div className="support-topic"><AppIcon name="help" /><span><strong>Payments &amp; withdrawals</strong><small>Ask about payment verification or payout status.</small></span><span>›</span></div>
        </Panel>
        <Panel title="Contact support" className="profile-panel">
          {localData ? (
            <div className="support-placeholder"><AppIcon name="help" size={24} /><strong>Support inbox</strong><small>This preview workspace is not connected to the live support inbox.</small></div>
          ) : (
            <form className="support-request-form" onSubmit={submitTicket}>
              <p className="panel-copy">Send a private request to the Sanwoo support team. You can follow replies here.</p>
              <label className="field-label">Topic
                <select required value={form.category} onChange={updateForm("category")} disabled={submitting}>
                  <option value="payments">Payments and withdrawals</option>
                  <option value="invoices">Invoices and payment links</option>
                  <option value="account">Account and profile</option>
                  <option value="other">Something else</option>
                </select>
              </label>
              <label className="field-label">Subject
                <input required minLength={4} maxLength={140} value={form.subject} onChange={updateForm("subject")} placeholder="What do you need help with?" disabled={submitting} />
              </label>
              <label className="field-label">Message
                <textarea required minLength={10} maxLength={5000} rows={5} value={form.message} onChange={updateForm("message")} placeholder="Include the relevant details. Do not send passwords, full card numbers, or banking PINs." disabled={submitting} />
              </label>
              {error && <p className="form-error" role="alert">{error}</p>}
              {notice && <p className="support-notice" role="status">{notice}</p>}
              <button type="submit" className="app-button app-button--primary" disabled={submitting}>{submitting ? "Sending request…" : "Send support request"}</button>
            </form>
          )}
        </Panel>
      </div>
      {!localData && (
        <Panel title="Your support requests" className="support-history-panel">
          {loading ? <p className="panel-copy" role="status">Loading your requests…</p>
            : error && tickets.length === 0 ? <p className="form-error" role="alert">{error}</p>
              : tickets.length === 0 ? <p className="panel-copy">You haven’t sent a support request yet.</p>
                : <div className="support-ticket-list">
                  {tickets.map((ticket) => {
                    const latestMessage = ticket.messages[ticket.messages.length - 1];
                    return (
                      <article className="support-ticket-card" key={ticket.id}>
                        <div className="support-ticket-heading">
                          <div><strong>{ticket.subject}</strong><small>{ticket.ticketNumber} · {ticket.category}</small></div>
                          <span className={`support-ticket-status support-ticket-status--${ticket.status}`}>{ticketStatusLabel(ticket.status)}</span>
                        </div>
                        <p>{latestMessage?.body}</p>
                        <small className="support-ticket-updated">Updated {new Date(ticket.updatedAt).toLocaleString("en-NG")}</small>
                        <details className="support-conversation">
                          <summary>View conversation ({ticket.messages.length} messages)</summary>
                          <div className="support-conversation-messages">
                            {ticket.messages.map((message) => (
                              <div className={`support-conversation-message support-conversation-message--${message.senderRole}`} key={message.id}>
                                <strong>{message.senderRole === "admin" ? "Sanwoo Support" : "You"}</strong>
                                <time>{new Date(message.createdAt).toLocaleString("en-NG")}</time>
                                <p>{message.body}</p>
                                {message.emailStatus && <small>Email {message.emailStatus === "sent" ? "sent" : message.emailStatus === "failed" ? "could not be delivered" : "not configured"}</small>}
                              </div>
                            ))}
                          </div>
                          <form className="support-reply-form" onSubmit={(event) => submitReply(event, ticket.id)}>
                            <label className="field-label">Reply to this request
                              <textarea required minLength={2} maxLength={5000} rows={3} value={replies[ticket.id] || ""} onChange={(event) => setReplies((current) => ({ ...current, [ticket.id]: event.target.value }))} placeholder="Add more details or reply to support" disabled={replyingTo === ticket.id} />
                            </label>
                            <button type="submit" className="app-button app-button--outline" disabled={replyingTo === ticket.id || (replies[ticket.id] || "").trim().length < 2}>{replyingTo === ticket.id ? "Sending…" : "Send reply"}</button>
                          </form>
                        </details>
                      </article>
                    );
                  })}
                </div>}
        </Panel>
      )}
    </>
  );
}
