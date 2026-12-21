import { useOutletContext } from "react-router-dom";
import AppIcon from "../components/ui/AppIcon.jsx";
import PageIntro from "../components/ui/PageIntro.jsx";
import Panel from "../components/ui/Panel.jsx";

export default function SupportPage() {
  const { localData } = useOutletContext();
  return (
    <>
      <PageIntro title="Support" copy="We’re here to help you keep business moving." />
      <div className="support-grid">
        <Panel title="How can we help?" className="profile-panel">
          <p className="panel-copy">Find guidance for common invoice and payment questions.</p>
          <div className="support-topic"><AppIcon name="receipt" /><span><strong>Invoices &amp; payment links</strong><small>Create, share, and manage invoices.</small></span><span>›</span></div>
          <div className="support-topic"><AppIcon name="help" /><span><strong>Payment status</strong><small>Understand pending, paid, and overdue states.</small></span><span>›</span></div>
        </Panel>
        <Panel title="Contact support" className="profile-panel">
          <p className="panel-copy">Support messaging will be connected when the service backend is ready.</p>
          <div className="support-placeholder"><AppIcon name="help" size={24} /><strong>Support inbox</strong><small>{localData ? "This isn’t a live support channel." : "Support inbox integration is not configured."}</small></div>
        </Panel>
      </div>
    </>
  );
}
