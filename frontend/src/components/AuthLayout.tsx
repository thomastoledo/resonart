import type { PropsWithChildren } from "react";
import { Link } from "react-router-dom";

export function AuthLayout({
  title,
  subtitle,
  children
}: PropsWithChildren<{ title: string; subtitle: string }>) {
  return (
    <div className="auth-layout">
      <div className="auth-card">
        <Link to="/" className="brand">
          Resonart
        </Link>
        <h1 className="section-title">{title}</h1>
        <p className="muted">{subtitle}</p>
        {children}
      </div>
    </div>
  );
}
