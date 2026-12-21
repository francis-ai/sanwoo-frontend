import { useEffect } from "react";
import { Link } from "react-router-dom";

export default function NotFoundPage() {
  useEffect(() => {
    document.title = "Page not found — Sanwoo";
  }, []);

  return (
    <main className="route-state">
      <h1>Page not found</h1>
      <p>The page you requested doesn’t exist.</p>
      <Link className="app-button app-button--primary" to="/">Return to Sanwoo</Link>
    </main>
  );
}
