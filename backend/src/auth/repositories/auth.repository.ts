import type { Prisma, PrismaClient } from "@prisma/client";
import { CreditLedgerEntryType } from "@prisma/client";
import { prisma } from "@/infrastructure/prisma/client.js";

type DbClient = PrismaClient | Prisma.TransactionClient;

class AuthRepository {
  async withTransaction<T>(handler: (db: Prisma.TransactionClient) => Promise<T>) {
    return prisma.$transaction((db) => handler(db));
  }

  async createArtist(
    input: { email: string; passwordHash: string; slug: string },
    db: DbClient = prisma
  ) {
    return db.artist.create({
      data: input
    });
  }

  async getArtistById(artistId: string, db: DbClient = prisma) {
    return db.artist.findUnique({
      where: { id: artistId }
    });
  }

  async getArtistByEmail(email: string, db: DbClient = prisma) {
    return db.artist.findUnique({
      where: { email }
    });
  }

  async createEmailVerificationToken(
    input: { artistId: string; tokenHash: string; expiresAt: Date },
    db: DbClient = prisma
  ) {
    return db.emailVerificationToken.create({
      data: input
    });
  }

  async getEmailVerificationTokenByHash(tokenHash: string, db: DbClient = prisma) {
    return db.emailVerificationToken.findUnique({
      where: { tokenHash },
      include: { artist: true }
    });
  }

  async consumeEmailVerificationToken(tokenId: string, db: DbClient = prisma) {
    return db.emailVerificationToken.update({
      where: { id: tokenId },
      data: { consumedAt: new Date() }
    });
  }

  async markArtistVerified(artistId: string, db: DbClient = prisma) {
    return db.artist.update({
      where: { id: artistId },
      data: { emailVerifiedAt: new Date() }
    });
  }

  async getFreeGrantEntry(artistId: string, db: DbClient = prisma) {
    return db.creditLedgerEntry.findFirst({
      where: {
        artistId,
        type: CreditLedgerEntryType.FREE_GRANT
      }
    });
  }

  async createCreditLedgerEntry(
    input: Prisma.CreditLedgerEntryUncheckedCreateInput,
    db: DbClient = prisma
  ) {
    return db.creditLedgerEntry.create({
      data: input
    });
  }

  async createRefreshToken(
    input: {
      artistId: string;
      tokenHash: string;
      expiresAt: Date;
      userAgent?: string | null;
      ipAddress?: string | null;
    },
    db: DbClient = prisma
  ) {
    return db.refreshToken.create({
      data: {
        artistId: input.artistId,
        tokenHash: input.tokenHash,
        expiresAt: input.expiresAt,
        userAgent: input.userAgent ?? null,
        ipAddress: input.ipAddress ?? null
      }
    });
  }

  async findRefreshTokenByHash(tokenHash: string, db: DbClient = prisma) {
    return db.refreshToken.findUnique({
      where: { tokenHash },
      include: { artist: true }
    });
  }

  async revokeRefreshToken(
    refreshTokenId: string,
    input?: { replacedByTokenId?: string | null },
    db: DbClient = prisma
  ) {
    return db.refreshToken.update({
      where: { id: refreshTokenId },
      data: {
        revokedAt: new Date(),
        replacedByTokenId: input?.replacedByTokenId ?? null
      }
    });
  }

  async touchRefreshToken(refreshTokenId: string, db: DbClient = prisma) {
    return db.refreshToken.update({
      where: { id: refreshTokenId },
      data: { lastUsedAt: new Date() }
    });
  }

  async revokeAllRefreshTokensForArtist(artistId: string, db: DbClient = prisma) {
    return db.refreshToken.updateMany({
      where: {
        artistId,
        revokedAt: null
      },
      data: { revokedAt: new Date() }
    });
  }
}

export const authRepository = new AuthRepository();
