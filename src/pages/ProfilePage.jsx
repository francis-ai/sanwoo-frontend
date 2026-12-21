import { useOutletContext } from "react-router-dom";
import PageIntro from "../components/ui/PageIntro.jsx";
import Panel from "../components/ui/Panel.jsx";
import StatusBadge from "../components/ui/StatusBadge.jsx";

export default function ProfilePage() {
  const { localData } = useOutletContext();
  return (
    <>
      <PageIntro title="Business profile" copy="The details customers see on your invoices." />
      <div className="profile-grid">
        <Panel title="Business identity" className="profile-panel">
          <div className="profile-identity"><span className="business-avatar-large">AB</span><div><strong>Amaka Beauty Studio</strong><small>Beauty &amp; personal care</small></div><button type="button" className="app-button app-button--outline" disabled>Edit later</button></div>
          <div className="profile-info-row"><span>Business email</span><strong>hello@amakabeauty.ng</strong></div>
          <div className="profile-info-row"><span>Phone number</span><strong>+234 803 555 0184</strong></div>
          <div className="profile-info-row"><span>Business address</span><strong>14 Adeola Odeku Street, Lagos</strong></div>
        </Panel>
        <Panel title="Payment destination" className="profile-panel">
          <p className="panel-copy">Payments are settled directly to this bank account through your payment provider.</p>
          <div className="bank-card"><span className="bank-card__symbol">₦</span><div><strong>GTBank</strong><small>•••• •••• 4821</small></div><StatusBadge status="Verified" /></div>
          <p className="profile-disclaimer">{localData ? "Business details shown here are sample information. Bank details are masked." : "Bank details are masked. Update them through account settings."}</p>
        </Panel>
      </div>
    </>
  );
}
