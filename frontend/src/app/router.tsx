import { createBrowserRouter } from "react-router-dom";
import { AppShell } from "@/components/AppShell";
import { GuestRoute } from "@/components/GuestRoute";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { VerifiedRoute } from "@/components/VerifiedRoute";
import { ArtworkDetailPage } from "@/pages/ArtworkDetailPage";
import { ArtworkFormPage } from "@/pages/ArtworkFormPage";
import { ArtworksPage } from "@/pages/ArtworksPage";
import { BillingPage } from "@/pages/BillingPage";
import { CheckoutCancelPage } from "@/pages/CheckoutCancelPage";
import { CheckoutSuccessPage } from "@/pages/CheckoutSuccessPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { LandingPage } from "@/pages/LandingPage";
import { LoginPage } from "@/pages/LoginPage";
import { PublicCampaignPage } from "@/pages/PublicCampaignPage";
import { RegisterPage } from "@/pages/RegisterPage";
import { VerifyEmailPage } from "@/pages/VerifyEmailPage";
import { VerifyEmailPendingPage } from "@/pages/VerifyEmailPendingPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <LandingPage />
  },
  {
    path: "/login",
    element: (
      <GuestRoute>
        <LoginPage />
      </GuestRoute>
    )
  },
  {
    path: "/register",
    element: (
      <GuestRoute>
        <RegisterPage />
      </GuestRoute>
    )
  },
  {
    path: "/verify-email",
    element: <VerifyEmailPage />
  },
  {
    path: "/verify-email-pending",
    element: (
      <ProtectedRoute>
        <VerifyEmailPendingPage />
      </ProtectedRoute>
    )
  },
  {
    path: "/c/:slug",
    element: <PublicCampaignPage />
  },
  {
    element: (
      <ProtectedRoute>
        <VerifiedRoute>
          <AppShell />
        </VerifiedRoute>
      </ProtectedRoute>
    ),
    children: [
      {
        path: "/dashboard",
        element: <DashboardPage />
      },
      {
        path: "/artworks",
        element: <ArtworksPage />
      },
      {
        path: "/artworks/new",
        element: <ArtworkFormPage mode="create" />
      },
      {
        path: "/artworks/:id/edit",
        element: <ArtworkFormPage mode="edit" />
      },
      {
        path: "/artworks/:id",
        element: <ArtworkDetailPage />
      },
      {
        path: "/billing",
        element: <BillingPage />
      },
      {
        path: "/billing/success",
        element: <CheckoutSuccessPage />
      },
      {
        path: "/billing/cancel",
        element: <CheckoutCancelPage />
      }
    ]
  }
]);
