import { apiRequest } from "@/api/client";
import type { Artist } from "@/types/api";

export type AuthResponse = {
  artist: Artist;
  accessToken: string;
};

export const registerArtist = (input: { email: string; password: string }) =>
  apiRequest<AuthResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify(input)
  });

export const loginArtist = (input: { email: string; password: string }) =>
  apiRequest<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(input)
  });

export const logoutArtist = () =>
  apiRequest<void>("/auth/logout", {
    method: "POST"
  });

export const getCurrentArtist = () =>
  apiRequest<Artist>("/auth/me", {
    method: "GET",
    auth: true
  });

export const resendVerification = () =>
  apiRequest<{ message: string }>("/auth/resend-verification", {
    method: "POST",
    auth: true
  });

export const verifyEmail = (token: string) =>
  apiRequest<{
    artist: Artist;
    creditsGranted: number;
  }>(`/auth/verify-email?token=${encodeURIComponent(token)}`, {
    method: "GET"
  });
