import type { PropsWithChildren } from "react";
import { Navigate } from "react-router-dom";
import { useAuthStore } from "@/store/auth-store";

export function VerifiedRoute({ children }: PropsWithChildren) {
  const artist = useAuthStore((state) => state.artist);

  if (artist && !artist.emailVerifiedAt) {
    return <Navigate to="/verify-email-pending" replace />;
  }

  return <>{children}</>;
}
