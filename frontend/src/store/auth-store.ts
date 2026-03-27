import { create } from "zustand";
import type { Artist } from "@/types/api";

type AuthState = {
  artist: Artist | null;
  accessToken: string | null;
  bootstrapped: boolean;
  setSession: (artist: Artist, accessToken: string) => void;
  updateArtist: (artist: Artist) => void;
  clearSession: () => void;
  markBootstrapped: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  artist: null,
  accessToken: null,
  bootstrapped: false,
  setSession: (artist, accessToken) => set({ artist, accessToken, bootstrapped: true }),
  updateArtist: (artist) => set((state) => ({ ...state, artist })),
  clearSession: () => set({ artist: null, accessToken: null, bootstrapped: true }),
  markBootstrapped: () => set((state) => ({ ...state, bootstrapped: true }))
}));
