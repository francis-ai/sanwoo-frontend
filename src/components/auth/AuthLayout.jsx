import BrandLogo from "../ui/BrandLogo.jsx";
import AppIcon from "../ui/AppIcon.jsx";

const highlights = [
  "Create clear, itemised invoices",
  "Share payment links with customers",
  "Track invoice status in one place",
];

export default function AuthLayout({ title, description, children }) {
  return (
    <main className="login-page">
      <div className="auth-shell">
        <aside className="auth-aside">
          <BrandLogo className="auth-aside__logo" tone="white" />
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
          <p className="auth-aside__footer">A calmer way to handle getting paid.</p>
        </aside>
        <section className="auth-main">
          {children}
        </section>
      </div>
    </main>
  );
}
