import { Link } from "react-router-dom";
import AuthLayout from "./AuthLayout.jsx";
import BrandLogo from "../ui/BrandLogo.jsx";

export default function AuthActionCard({ asideTitle, asideDescription, eyebrow, title, description, children }) {
  return (
    <AuthLayout title={asideTitle} description={asideDescription}>
      <section className="login-card account-action-card">
        <Link className="login-brand" to="/" aria-label="Sanwoo home"><BrandLogo className="login-brand__logo" alt="" /></Link>
        <p className="app-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="auth-form-copy">{description}</p>
        {children}
      </section>
    </AuthLayout>
  );
}
