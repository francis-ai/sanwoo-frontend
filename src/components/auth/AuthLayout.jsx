import BrandLogo from "../ui/BrandLogo.jsx";
import AppIcon from "../ui/AppIcon.jsx";

const highlights = [
  "Create clear, itemised invoices",
  "Share payment links with customers",
  "Track invoice status in one place",
];

export default function AuthLayout({ title, description, compact = false, children }) {
  return (
    <main className={`login-page ${compact ? "login-page--compact" : ""}`}>
      <div className="auth-shell">
        <aside className="auth-aside">
          <div className="auth-aside__top">
            <BrandLogo className="auth-aside__logo" tone="white" />
            <span className="auth-aside__tag">MADE FOR BUSINESS</span>
          </div>
          <div className="auth-aside__content">
            <p className="auth-aside__eyebrow">BUSINESS, WITH CLARITY</p>
            <h2>{title}</h2>
            <p className="auth-aside__description">{description}</p>
            <ul className="auth-aside__highlights">
              {highlights.map((highlight) => (
                <li key={highlight}><AppIcon name="check" size={16} />{highlight}</li>
              ))}
            </ul>
          </div>
          <div className="auth-aside__visual" aria-hidden="true">
            <span className="auth-visual__halo" />
            <div className="auth-visual__receipt">
              <span className="auth-visual__receipt-brand"><i /> Sanwoo</span>
              <small>INVOICE · INV-1048</small>
              <strong>₦85,000</strong>
              <span className="auth-visual__receipt-status"><i /> Payment received</span>
            </div>
            <div className="auth-visual__note"><span>Good work, paid.</span><i>✓</i></div>
          </div>
          <p className="auth-aside__footer">A calmer way to handle getting paid.</p>
        </aside>
        <section className="auth-main">
          {children}
        </section>
      </div>
    </main>
  );
}
