CREATE TYPE "InteractionType" AS ENUM ('SKIP', 'FEEDBACK');
CREATE TYPE "PriceRange" AS ENUM ('UNDER_500', 'BETWEEN_500_1500', 'BETWEEN_1500_5000', 'ABOVE_5000');
CREATE TYPE "CreditLedgerEntryType" AS ENUM ('FREE_GRANT', 'PURCHASE', 'CONSUMPTION', 'ADJUSTMENT');
CREATE TYPE "BillingPurchaseStatus" AS ENUM ('PENDING', 'COMPLETED', 'CANCELLED', 'FAILED');

CREATE TABLE "Artist" (
  "id" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "passwordHash" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "emailVerifiedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Artist_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "EmailVerificationToken" (
  "id" TEXT NOT NULL,
  "artistId" TEXT NOT NULL,
  "tokenHash" TEXT NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "consumedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "EmailVerificationToken_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "RefreshToken" (
  "id" TEXT NOT NULL,
  "artistId" TEXT NOT NULL,
  "tokenHash" TEXT NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "revokedAt" TIMESTAMP(3),
  "userAgent" TEXT,
  "ipAddress" TEXT,
  "replacedByTokenId" TEXT,
  "lastUsedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "RefreshToken_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Artwork" (
  "id" TEXT NOT NULL,
  "artistId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "imageUrl" TEXT NOT NULL,
  "description" TEXT,
  "isArchived" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Artwork_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "PublicSession" (
  "id" TEXT NOT NULL,
  "artistId" TEXT NOT NULL,
  "tokenHash" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "lastSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "PublicSession_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "FeedbackInteraction" (
  "id" TEXT NOT NULL,
  "artworkId" TEXT NOT NULL,
  "publicSessionId" TEXT NOT NULL,
  "interactionType" "InteractionType" NOT NULL,
  "text" TEXT,
  "priceRange" "PriceRange",
  "purchaseIntent" BOOLEAN,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "FeedbackInteraction_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "CreditLedgerEntry" (
  "id" TEXT NOT NULL,
  "artistId" TEXT NOT NULL,
  "type" "CreditLedgerEntryType" NOT NULL,
  "amount" INTEGER NOT NULL,
  "reason" TEXT NOT NULL,
  "metadata" JSONB,
  "sourceReference" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "CreditLedgerEntry_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "BillingPurchase" (
  "id" TEXT NOT NULL,
  "artistId" TEXT NOT NULL,
  "stripeCheckoutSessionId" TEXT NOT NULL,
  "stripePaymentIntentId" TEXT,
  "stripeCustomerEmail" TEXT,
  "amountCents" INTEGER NOT NULL,
  "currency" TEXT NOT NULL,
  "creditsGranted" INTEGER NOT NULL,
  "status" "BillingPurchaseStatus" NOT NULL DEFAULT 'PENDING',
  "metadata" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "completedAt" TIMESTAMP(3),
  CONSTRAINT "BillingPurchase_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ProcessedWebhookEvent" (
  "id" TEXT NOT NULL,
  "provider" TEXT NOT NULL,
  "eventId" TEXT NOT NULL,
  "type" TEXT NOT NULL,
  "payload" JSONB,
  "processedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ProcessedWebhookEvent_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Artist_email_key" ON "Artist"("email");
CREATE UNIQUE INDEX "Artist_slug_key" ON "Artist"("slug");
CREATE UNIQUE INDEX "EmailVerificationToken_tokenHash_key" ON "EmailVerificationToken"("tokenHash");
CREATE INDEX "EmailVerificationToken_artistId_idx" ON "EmailVerificationToken"("artistId");
CREATE INDEX "EmailVerificationToken_expiresAt_idx" ON "EmailVerificationToken"("expiresAt");
CREATE UNIQUE INDEX "RefreshToken_tokenHash_key" ON "RefreshToken"("tokenHash");
CREATE UNIQUE INDEX "RefreshToken_replacedByTokenId_key" ON "RefreshToken"("replacedByTokenId");
CREATE INDEX "RefreshToken_artistId_idx" ON "RefreshToken"("artistId");
CREATE INDEX "RefreshToken_expiresAt_idx" ON "RefreshToken"("expiresAt");
CREATE INDEX "Artwork_artistId_isArchived_idx" ON "Artwork"("artistId", "isArchived");
CREATE UNIQUE INDEX "PublicSession_tokenHash_key" ON "PublicSession"("tokenHash");
CREATE INDEX "PublicSession_artistId_createdAt_idx" ON "PublicSession"("artistId", "createdAt");
CREATE UNIQUE INDEX "FeedbackInteraction_artworkId_publicSessionId_key" ON "FeedbackInteraction"("artworkId", "publicSessionId");
CREATE INDEX "FeedbackInteraction_publicSessionId_idx" ON "FeedbackInteraction"("publicSessionId");
CREATE INDEX "FeedbackInteraction_artworkId_interactionType_idx" ON "FeedbackInteraction"("artworkId", "interactionType");
CREATE INDEX "FeedbackInteraction_createdAt_idx" ON "FeedbackInteraction"("createdAt");
CREATE UNIQUE INDEX "CreditLedgerEntry_sourceReference_key" ON "CreditLedgerEntry"("sourceReference");
CREATE INDEX "CreditLedgerEntry_artistId_createdAt_idx" ON "CreditLedgerEntry"("artistId", "createdAt");
CREATE INDEX "CreditLedgerEntry_artistId_type_createdAt_idx" ON "CreditLedgerEntry"("artistId", "type", "createdAt");
CREATE UNIQUE INDEX "BillingPurchase_stripeCheckoutSessionId_key" ON "BillingPurchase"("stripeCheckoutSessionId");
CREATE UNIQUE INDEX "BillingPurchase_stripePaymentIntentId_key" ON "BillingPurchase"("stripePaymentIntentId");
CREATE INDEX "BillingPurchase_artistId_createdAt_idx" ON "BillingPurchase"("artistId", "createdAt");
CREATE UNIQUE INDEX "ProcessedWebhookEvent_eventId_key" ON "ProcessedWebhookEvent"("eventId");

ALTER TABLE "EmailVerificationToken"
  ADD CONSTRAINT "EmailVerificationToken_artistId_fkey"
  FOREIGN KEY ("artistId") REFERENCES "Artist"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "RefreshToken"
  ADD CONSTRAINT "RefreshToken_artistId_fkey"
  FOREIGN KEY ("artistId") REFERENCES "Artist"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "RefreshToken"
  ADD CONSTRAINT "RefreshToken_replacedByTokenId_fkey"
  FOREIGN KEY ("replacedByTokenId") REFERENCES "RefreshToken"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "Artwork"
  ADD CONSTRAINT "Artwork_artistId_fkey"
  FOREIGN KEY ("artistId") REFERENCES "Artist"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PublicSession"
  ADD CONSTRAINT "PublicSession_artistId_fkey"
  FOREIGN KEY ("artistId") REFERENCES "Artist"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "FeedbackInteraction"
  ADD CONSTRAINT "FeedbackInteraction_artworkId_fkey"
  FOREIGN KEY ("artworkId") REFERENCES "Artwork"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "FeedbackInteraction"
  ADD CONSTRAINT "FeedbackInteraction_publicSessionId_fkey"
  FOREIGN KEY ("publicSessionId") REFERENCES "PublicSession"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "CreditLedgerEntry"
  ADD CONSTRAINT "CreditLedgerEntry_artistId_fkey"
  FOREIGN KEY ("artistId") REFERENCES "Artist"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "BillingPurchase"
  ADD CONSTRAINT "BillingPurchase_artistId_fkey"
  FOREIGN KEY ("artistId") REFERENCES "Artist"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
