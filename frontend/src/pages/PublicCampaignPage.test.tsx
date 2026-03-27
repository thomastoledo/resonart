import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PublicCampaignPage } from "@/pages/PublicCampaignPage";

const {
  mockCreatePublicSession,
  mockGetNextArtwork,
  mockSubmitPublicInteraction
} = vi.hoisted(() => ({
  mockCreatePublicSession: vi.fn(),
  mockGetNextArtwork: vi.fn(),
  mockSubmitPublicInteraction: vi.fn()
}));

vi.mock("@/features/public-campaign/public-campaign.api", () => ({
  createPublicSession: mockCreatePublicSession,
  getNextArtwork: mockGetNextArtwork,
  submitPublicInteraction: mockSubmitPublicInteraction
}));

const renderPage = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false
      }
    }
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={["/c/atelier-demo"]}>
        <Routes>
          <Route path="/c/:slug" element={<PublicCampaignPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
};

describe("PublicCampaignPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockCreatePublicSession.mockResolvedValue({ sessionCreated: true });
  });

  it("submits a skip and then shows the completion state", async () => {
    mockGetNextArtwork
      .mockResolvedValueOnce({
        status: "READY",
        creditsRemaining: 10,
        artwork: {
          id: "artwork_1",
          title: "Silence mineral",
          imageUrl: "https://example.com/image.jpg",
          description: null
        }
      })
      .mockResolvedValueOnce({
        status: "COMPLETE",
        creditsRemaining: 9,
        artwork: null
      });
    mockSubmitPublicInteraction.mockResolvedValue({ interactionId: "interaction_1" });

    renderPage();

    expect(await screen.findByText("Silence mineral")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Je passe" }));

    await waitFor(() => {
      expect(mockSubmitPublicInteraction).toHaveBeenCalledWith("atelier-demo", {
        artworkId: "artwork_1",
        interactionType: "SKIP"
      });
    });

    expect(await screen.findByText("Merci pour votre visite")).toBeInTheDocument();
  });

  it("opens the feedback form when resonance is selected", async () => {
    mockGetNextArtwork.mockResolvedValue({
      status: "READY",
      creditsRemaining: 10,
      artwork: {
        id: "artwork_2",
        title: "Rive interieure",
        imageUrl: "https://example.com/image-2.jpg",
        description: "Une image calme."
      }
    });

    renderPage();

    expect(await screen.findByText("Rive interieure")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Cette œuvre me parle" }));

    expect(
      await screen.findByLabelText("Qu’est-ce que cette œuvre vous évoque ?")
    ).toBeInTheDocument();
  });
});
