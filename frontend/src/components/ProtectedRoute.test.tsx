import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { VerifiedRoute } from "@/components/VerifiedRoute";
import { useAuthStore } from "@/store/auth-store";

const renderWithRouter = (initialPath: string) => {
  const router = createMemoryRouter(
    [
      {
        path: "/login",
        element: <div>Login page</div>
      },
      {
        path: "/verify-email-pending",
        element: <div>Verify email page</div>
      },
      {
        path: "/dashboard",
        element: (
          <ProtectedRoute>
            <VerifiedRoute>
              <div>Dashboard page</div>
            </VerifiedRoute>
          </ProtectedRoute>
        )
      }
    ],
    {
      initialEntries: [initialPath]
    }
  );

  const queryClient = new QueryClient();

  return render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
};

afterEach(() => {
  useAuthStore.setState({
    artist: null,
    accessToken: null,
    bootstrapped: true
  });
});

describe("ProtectedRoute and VerifiedRoute", () => {
  it("redirects unauthenticated users to login", async () => {
    useAuthStore.setState({
      artist: null,
      accessToken: null,
      bootstrapped: true
    });

    renderWithRouter("/dashboard");

    expect(await screen.findByText("Login page")).toBeInTheDocument();
  });

  it("redirects unverified artists to the verification screen", async () => {
    useAuthStore.setState({
      artist: {
        id: "artist_1",
        email: "demo@resonart.local",
        slug: "atelier-demo",
        emailVerifiedAt: null,
        createdAt: new Date().toISOString()
      },
      accessToken: "token",
      bootstrapped: true
    });

    renderWithRouter("/dashboard");

    expect(await screen.findByText("Verify email page")).toBeInTheDocument();
  });
});
