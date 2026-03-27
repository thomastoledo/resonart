import { useEffect } from "react";
import { useAuthStore } from "@/store/auth-store";
import { apiRequest } from "@/api/client";
import type { Artist } from "@/types/api";

export const useAuthBootstrap = () => {
  const bootstrapped = useAuthStore((state) => state.bootstrapped);
  const setSession = useAuthStore((state) => state.setSession);
  const markBootstrapped = useAuthStore((state) => state.markBootstrapped);

  useEffect(() => {
    if (bootstrapped) {
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        const data = await apiRequest<{ accessToken: string; artist: Artist }>("/auth/refresh", {
          method: "POST"
        });

        if (!cancelled) {
          setSession(data.artist, data.accessToken);
        }
      } catch {
        if (!cancelled) {
          markBootstrapped();
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [bootstrapped, markBootstrapped, setSession]);
};
