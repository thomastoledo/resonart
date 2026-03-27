import argon2 from "argon2";
import { env } from "@/infrastructure/config/env.js";
import { emailService } from "@/infrastructure/email/email.factory.js";
import { signAccessToken } from "@/infrastructure/security/tokens.js";
import { generateOpaqueToken, hashToken } from "@/infrastructure/utils/crypto.js";
import { AppError } from "@/infrastructure/utils/errors.js";
import { authRepository } from "@/auth/repositories/auth.repository.js";
import { artistsService } from "@/artists/services/artists.service.js";

type SessionContext = {
  ipAddress?: string | null;
  userAgent?: string | null;
};

type AuthenticatedArtist = {
  id: string;
  email: string;
  slug: string;
  emailVerifiedAt: Date | null;
  createdAt: Date;
};

export class AuthService {
  private serializeArtist(artist: AuthenticatedArtist) {
    return {
      id: artist.id,
      email: artist.email,
      slug: artist.slug,
      emailVerifiedAt: artist.emailVerifiedAt,
      createdAt: artist.createdAt
    };
  }

  private async issueRefreshToken(artistId: string, context: SessionContext) {
    const rawRefreshToken = generateOpaqueToken(48);
    const refreshTokenHash = hashToken(rawRefreshToken);
    const expiresAt = new Date(Date.now() + env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000);

    const storedToken = await authRepository.createRefreshToken({
      artistId,
      tokenHash: refreshTokenHash,
      expiresAt,
      ipAddress: context.ipAddress,
      userAgent: context.userAgent
    });

    return {
      rawRefreshToken,
      storedToken
    };
  }

  private async sendVerificationEmail(artist: { email: string }, rawToken: string) {
    const verificationUrl = `${env.APP_BASE_URL}/verify-email?token=${encodeURIComponent(rawToken)}`;
    await emailService.sendVerificationEmail({
      to: artist.email,
      verificationUrl
    });
  }

  private async createVerificationToken(artistId: string) {
    const rawToken = generateOpaqueToken(32);
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + env.EMAIL_VERIFICATION_TTL_HOURS * 60 * 60 * 1000);

    await authRepository.createEmailVerificationToken({
      artistId,
      tokenHash,
      expiresAt
    });

    return rawToken;
  }

  async register(input: { email: string; password: string }, context: SessionContext) {
    const existingArtist = await authRepository.getArtistByEmail(input.email);
    if (existingArtist) {
      throw new AppError(409, "REGISTER_FAILED", "Unable to create account with provided credentials.");
    }

    const passwordHash = await argon2.hash(input.password, {
      type: argon2.argon2id,
      memoryCost: 19456,
      timeCost: 2,
      parallelism: 1
    });

    const emailSeed = input.email.split("@")[0] ?? "atelier";
    const slug = await artistsService.generateUniqueSlug(emailSeed);

    const artist = await authRepository.createArtist({
      email: input.email,
      passwordHash,
      slug
    });

    const verificationToken = await this.createVerificationToken(artist.id);
    await this.sendVerificationEmail(artist, verificationToken);

    const { rawRefreshToken } = await this.issueRefreshToken(artist.id, context);
    const accessToken = signAccessToken({ artistId: artist.id });

    return {
      artist: this.serializeArtist(artist),
      accessToken,
      refreshToken: rawRefreshToken
    };
  }

  async login(input: { email: string; password: string }, context: SessionContext) {
    const artist = await authRepository.getArtistByEmail(input.email);

    if (!artist) {
      throw new AppError(401, "INVALID_CREDENTIALS", "Invalid credentials.");
    }

    const matches = await argon2.verify(artist.passwordHash, input.password);
    if (!matches) {
      throw new AppError(401, "INVALID_CREDENTIALS", "Invalid credentials.");
    }

    const { rawRefreshToken } = await this.issueRefreshToken(artist.id, context);
    const accessToken = signAccessToken({ artistId: artist.id });

    return {
      artist: this.serializeArtist(artist),
      accessToken,
      refreshToken: rawRefreshToken
    };
  }

  async logout(rawRefreshToken?: string) {
    if (!rawRefreshToken) {
      return;
    }

    const refreshToken = await authRepository.findRefreshTokenByHash(hashToken(rawRefreshToken));
    if (!refreshToken || refreshToken.revokedAt) {
      return;
    }

    await authRepository.revokeRefreshToken(refreshToken.id);
  }

  async refresh(rawRefreshToken: string, context: SessionContext) {
    const refreshTokenHash = hashToken(rawRefreshToken);
    const currentToken = await authRepository.findRefreshTokenByHash(refreshTokenHash);

    if (!currentToken) {
      throw new AppError(401, "UNAUTHORIZED", "Session could not be refreshed.");
    }

    if (currentToken.revokedAt) {
      await authRepository.revokeAllRefreshTokensForArtist(currentToken.artistId);
      throw new AppError(401, "UNAUTHORIZED", "Session could not be refreshed.");
    }

    if (currentToken.expiresAt.getTime() < Date.now()) {
      await authRepository.revokeRefreshToken(currentToken.id);
      throw new AppError(401, "UNAUTHORIZED", "Session could not be refreshed.");
    }

    return authRepository.withTransaction(async (db) => {
      const nextRawRefreshToken = generateOpaqueToken(48);
      const nextRefreshTokenHash = hashToken(nextRawRefreshToken);
      const expiresAt = new Date(Date.now() + env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000);

      const nextToken = await authRepository.createRefreshToken(
        {
          artistId: currentToken.artistId,
          tokenHash: nextRefreshTokenHash,
          expiresAt,
          userAgent: context.userAgent,
          ipAddress: context.ipAddress
        },
        db
      );

      await authRepository.revokeRefreshToken(
        currentToken.id,
        { replacedByTokenId: nextToken.id },
        db
      );
      await authRepository.touchRefreshToken(nextToken.id, db);

      return {
        artist: this.serializeArtist(currentToken.artist),
        accessToken: signAccessToken({ artistId: currentToken.artistId }),
        refreshToken: nextRawRefreshToken
      };
    });
  }

  async getMe(artistId: string) {
    const artist = await authRepository.getArtistById(artistId);

    if (!artist) {
      throw new AppError(404, "ARTIST_NOT_FOUND", "Artist account was not found.");
    }

    return this.serializeArtist(artist);
  }

  async resendVerification(artistId: string) {
    const artist = await authRepository.getArtistById(artistId);
    if (!artist) {
      throw new AppError(404, "ARTIST_NOT_FOUND", "Artist account was not found.");
    }

    if (artist.emailVerifiedAt) {
      return {
        alreadyVerified: true
      };
    }

    const rawToken = await this.createVerificationToken(artistId);
    await this.sendVerificationEmail(artist, rawToken);

    return {
      alreadyVerified: false
    };
  }

  async verifyEmail(rawToken: string) {
    const verificationRecord = await authRepository.getEmailVerificationTokenByHash(hashToken(rawToken));

    if (!verificationRecord) {
      throw new AppError(400, "INVALID_VERIFICATION_TOKEN", "Verification link is invalid or expired.");
    }

    if (verificationRecord.consumedAt || verificationRecord.expiresAt.getTime() < Date.now()) {
      throw new AppError(400, "INVALID_VERIFICATION_TOKEN", "Verification link is invalid or expired.");
    }

    return authRepository.withTransaction(async (db) => {
      await authRepository.consumeEmailVerificationToken(verificationRecord.id, db);

      let artist = verificationRecord.artist;
      if (!artist.emailVerifiedAt) {
        artist = await authRepository.markArtistVerified(artist.id, db);
      }

      const existingGrant = await authRepository.getFreeGrantEntry(artist.id, db);
      if (!existingGrant) {
        await authRepository.createCreditLedgerEntry(
          {
            artistId: artist.id,
            type: "FREE_GRANT",
            amount: env.FREE_CREDIT_GRANT,
            reason: "Initial verified account grant",
            sourceReference: `free-grant:${artist.id}`
          },
          db
        );
      }

      return {
        artist: this.serializeArtist(artist),
        creditsGranted: existingGrant ? 0 : env.FREE_CREDIT_GRANT
      };
    });
  }
}

export const authService = new AuthService();
