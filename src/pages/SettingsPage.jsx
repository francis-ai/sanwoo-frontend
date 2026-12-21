import { useOutletContext } from "react-router-dom";
import PageIntro from "../components/ui/PageIntro.jsx";
import Panel from "../components/ui/Panel.jsx";

export default function SettingsPage() {
  const { localData } = useOutletContext();
  return (
    <>
      <PageIntro title="Business settings" copy="Make Sanwoo feel like your business." />
      <div className="profile-grid">
        <Panel title="Brand identity" className="profile-panel">
          <p className="panel-copy">Personalise the invoices you send.</p>
          <div className="upload-placeholder"><span>＋</span><strong>Upload business logo</strong><small>PNG or JPG · Maximum 2 MB</small></div>
          <div className="profile-info-row"><span>Brand colour</span><strong><i className="brand-color-swatch" /> #123C35</strong></div>
        </Panel>
        <Panel title="Invoice defaults" className="profile-panel">
          <p className="panel-copy">Applied automatically to new invoices.</p>
          <div className="profile-info-row"><span>Currency</span><strong>NGN · ₦</strong></div>
          <div className="profile-info-row"><span>Default payment window</span><strong>7 days</strong></div>
          <div className="profile-info-row"><span>Payment link expiry</span><strong>2 hours</strong></div>
        </Panel>
      </div>
      {localData && <p className="demo-note">Settings are not connected to an account yet.</p>}
    </>
  );
}
