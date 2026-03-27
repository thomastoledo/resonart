import type { PropsWithChildren } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { LoadingBlock } from "@/components/LoadingBlock";
import { useAuthStore } from "@/store/auth-store";

export function ProtectedRoute({ children }: PropsWithChildren) {
  const bootstrapped = useAuthStore((state) => state.bootstrapped);
  const artist = useAuthStore((state) => state.artist);
  const location = useLocation();

  if (!bootstrapped) {
    return <LoadingBlock label="Restoring your studio..." />;
  }

  if (!artist) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <>{children}</>;
}
