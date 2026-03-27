import { useAuthStore } from "@/store/auth-store";
import type { Artist } from "@/types/api";

const apiBaseUrl = import.meta.env.VITE_API_URL ?? "http://localhost:4000/api";

type ApiErrorShape = {
  error?: {
    code?: string;
    message?: string;
  };
};

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

let refreshPromise: Promise<string | null> | null = null;

const refreshAccessToken = async () => {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const response = await fetch(`${apiBaseUrl}/auth/refresh`, {
          method: "POST",
          credentials: "include"
        });

        if (!response.ok) {
          useAuthStore.getState().clearSession();
          return null;
        }

        const payload = (await response.json()) as {
          data: {
            accessToken: string;
            artist: Artist;
          };
        };

        useAuthStore.getState().setSession(payload.data.artist, payload.data.accessToken);
        return payload.data.accessToken;
      } catch {
        useAuthStore.getState().clearSession();
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }

  return refreshPromise;
};

type RequestOptions = RequestInit & {
  auth?: boolean;
  retryOnUnauthorized?: boolean;
};

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers(options.headers);
  const body = options.body;

  if (body && !(body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (options.auth) {
    const token = useAuthStore.getState().accessToken;
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...options,
    headers,
    credentials: "include"
  });

  if (response.status === 401 && options.auth && options.retryOnUnauthorized !== false) {
    const refreshedToken = await refreshAccessToken();
    if (refreshedToken) {
      return apiRequest<T>(path, {
        ...options,
        retryOnUnauthorized: false
      });
    }
  }

  if (!response.ok) {
    const errorPayload = ((await response.json().catch(() => ({}))) as ApiErrorShape) ?? {};
    throw new ApiError(
      errorPayload.error?.message ?? "An unexpected error occurred.",
      response.status,
      errorPayload.error?.code
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const payload = (await response.json()) as { data: T };
  return payload.data;
}
