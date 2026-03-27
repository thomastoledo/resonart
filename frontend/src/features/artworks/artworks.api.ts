import { apiRequest } from "@/api/client";
import type { Artwork } from "@/types/api";

export const listArtworks = () =>
  apiRequest<Artwork[]>("/artworks", {
    method: "GET",
    auth: true
  });

export const getArtwork = (id: string) =>
  apiRequest<Artwork>(`/artworks/${id}`, {
    method: "GET",
    auth: true
  });

export const createArtwork = (input: {
  title: string;
  imageUrl: string;
  description?: string | null;
}) =>
  apiRequest<Artwork>("/artworks", {
    method: "POST",
    auth: true,
    body: JSON.stringify(input)
  });

export const updateArtwork = (
  id: string,
  input: Partial<{
    title: string;
    imageUrl: string;
    description: string | null;
    isArchived: boolean;
  }>
) =>
  apiRequest<Artwork>(`/artworks/${id}`, {
    method: "PATCH",
    auth: true,
    body: JSON.stringify(input)
  });
