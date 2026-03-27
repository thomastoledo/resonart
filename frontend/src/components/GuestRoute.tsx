import type { PropsWithChildren } from "react";
import { Navigate } from "react-router-dom";
import { useAuthStore } from "@/store/auth-store";

export function GuestRoute({ children }: PropsWithChildren) {
  const bootstrapped = useAuthStore((state) => state.bootstrapped);
  const artist = useAuthStore((state) => state.artist);

  if (!bootstrapped) {
    return null;
  }

  if (artist) {
    return <Navigate to={artist.emailVerifiedAt ? "/dashboard" : "/verify-email-pending"} replace />;
  }

  return <>{children}</>;
}
