import { useMemo } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Button } from "@/components/Button";
import { logoutArtist } from "@/features/auth/auth.api";
import { queryClient } from "@/app/query-client";
import { useAuthStore } from "@/store/auth-store";

const navigation = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/artworks", label: "Works" },
  { to: "/billing", label: "Credits" }
];

export function AppShell() {
  const artist = useAuthStore((state) => state.artist);
  const clearSession = useAuthStore((state) => state.clearSession);
  const navigate = useNavigate();

  const publicUrl = useMemo(() => (artist ? `/c/${artist.slug}` : null), [artist]);

  const handleLogout = async () => {
    await logoutArtist().catch(() => undefined);
    clearSession();
    queryClient.clear();
    navigate("/login");
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="container topbar-inner">
          <NavLink to="/dashboard" className="brand">
            Resonart
          </NavLink>
          <nav className="nav-links">
            {navigation.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`.trim()}
              >
                {item.label}
              </NavLink>
            ))}
            {publicUrl ? (
              <NavLink to={publicUrl} className="nav-link">
                Public page
              </NavLink>
            ) : null}
          </nav>
          <div className="inline-actions">
            {artist ? <span className="badge">{artist.emailVerifiedAt ? "Verified" : "Pending"}</span> : null}
            <Button variant="ghost" onClick={handleLogout}>
              Log out
            </Button>
          </div>
        </div>
      </header>
      <main className="page">
        <div className="container">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
