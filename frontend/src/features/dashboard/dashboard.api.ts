import { apiRequest } from "@/api/client";
import type { ArtworkAnalytics, ArtworkMetrics, DashboardSummary } from "@/types/api";

export const getDashboardSummary = () =>
  apiRequest<DashboardSummary>("/dashboard/summary", {
    method: "GET",
    auth: true
  });

export const getDashboardArtworks = () =>
  apiRequest<ArtworkMetrics[]>("/dashboard/artworks", {
    method: "GET",
    auth: true
  });

export const getDashboardArtworkDetail = (id: string) =>
  apiRequest<ArtworkAnalytics>(`/dashboard/artworks/${id}`, {
    method: "GET",
    auth: true
  });
