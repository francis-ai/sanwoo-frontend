import AuthLayout from "./AuthLayout.jsx";

export default function AuthActionCard({ asideTitle, asideDescription, eyebrow, title, description, children }) {
  return (
    <AuthLayout title={asideTitle} description={asideDescription}>
      <section className="login-card account-action-card">
        <p className="app-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="auth-form-copy">{description}</p>
        {children}
      </section>
    </AuthLayout>
  );
}
