import { beforeEach, describe, expect, it, vi } from "vitest";

const mockGetArtistById = vi.fn();
const mockGetArtistByEmail = vi.fn();
const mockGetEmailVerificationTokenByHash = vi.fn();
const mockConsumeEmailVerificationToken = vi.fn();
const mockMarkArtistVerified = vi.fn();
const mockGetFreeGrantEntry = vi.fn();
const mockCreateCreditLedgerEntry = vi.fn();
const mockCreateRefreshToken = vi.fn();
const mockFindRefreshTokenByHash = vi.fn();
const mockRevokeRefreshToken = vi.fn();
const mockTouchRefreshToken = vi.fn();
const mockRevokeAllRefreshTokensForArtist = vi.fn();
const mockWithTransaction = vi.fn();
const mockGenerateOpaqueToken = vi.fn();
const mockHashToken = vi.fn((value: string) => `hash:${value}`);

vi.mock("@/auth/repositories/auth.repository.js", () => ({
  authRepository: {
    getArtistById: mockGetArtistById,
    getArtistByEmail: mockGetArtistByEmail,
    getEmailVerificationTokenByHash: mockGetEmailVerificationTokenByHash,
    consumeEmailVerificationToken: mockConsumeEmailVerificationToken,
    markArtistVerified: mockMarkArtistVerified,
    getFreeGrantEntry: mockGetFreeGrantEntry,
    createCreditLedgerEntry: mockCreateCreditLedgerEntry,
    createRefreshToken: mockCreateRefreshToken,
    findRefreshTokenByHash: mockFindRefreshTokenByHash,
    revokeRefreshToken: mockRevokeRefreshToken,
    touchRefreshToken: mockTouchRefreshToken,
    revokeAllRefreshTokensForArtist: mockRevokeAllRefreshTokensForArtist,
    withTransaction: mockWithTransaction,
    createArtist: vi.fn(),
    createEmailVerificationToken: vi.fn()
  }
}));

vi.mock("@/artists/services/artists.service.js", () => ({
  artistsService: {
    generateUniqueSlug: vi.fn()
  }
}));

vi.mock("@/infrastructure/email/email.factory.js", () => ({
  emailService: {
    sendVerificationEmail: vi.fn()
  }
}));

vi.mock("@/infrastructure/utils/crypto.js", () => ({
  generateOpaqueToken: mockGenerateOpaqueToken,
  hashToken: mockHashToken
}));

describe("AuthService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockWithTransaction.mockImplementation(async (handler: (db: object) => Promise<unknown>) => handler({}));
  });

  it("rejects expired email verification tokens", async () => {
    const { AuthService } = await import("@/auth/services/auth.service.js");
    const service = new AuthService();

    mockGetEmailVerificationTokenByHash.mockResolvedValue({
      id: "token_1",
      expiresAt: new Date(Date.now() - 1000),
      consumedAt: null,
      artist: {
        id: "artist_1",
        email: "demo@resonart.local",
        slug: "atelier-demo",
        emailVerifiedAt: null,
        createdAt: new Date()
      }
    });

    await expect(service.verifyEmail("raw-token")).rejects.toMatchObject({
      code: "INVALID_VERIFICATION_TOKEN"
    });
  });

  it("rotates refresh tokens and revokes the previous session token", async () => {
    const { AuthService } = await import("@/auth/services/auth.service.js");
    const service = new AuthService();

    mockFindRefreshTokenByHash.mockResolvedValue({
      id: "refresh_1",
      artistId: "artist_1",
      expiresAt: new Date(Date.now() + 60_000),
      revokedAt: null,
      artist: {
        id: "artist_1",
        email: "demo@resonart.local",
        slug: "atelier-demo",
        emailVerifiedAt: new Date(),
        createdAt: new Date()
      }
    });
    mockGenerateOpaqueToken.mockReturnValue("rotated-refresh-token");
    mockCreateRefreshToken.mockResolvedValue({ id: "refresh_2" });

    const result = await service.refresh("existing-refresh-token", {
      ipAddress: "127.0.0.1",
      userAgent: "vitest"
    });

    expect(result.refreshToken).toBe("rotated-refresh-token");
    expect(mockCreateRefreshToken).toHaveBeenCalledWith(
      expect.objectContaining({
        artistId: "artist_1",
        tokenHash: "hash:rotated-refresh-token"
      }),
      expect.anything()
    );
    expect(mockRevokeRefreshToken).toHaveBeenCalledWith(
      "refresh_1",
      { replacedByTokenId: "refresh_2" },
      expect.anything()
    );
  });
});
