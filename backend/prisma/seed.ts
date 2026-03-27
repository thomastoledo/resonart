import argon2 from "argon2";
import { PrismaClient, CreditLedgerEntryType, InteractionType, PriceRange, BillingPurchaseStatus } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const demoPasswordHash = await argon2.hash("resonart-demo-password", {
    type: argon2.argon2id
  });

  const artist = await prisma.artist.upsert({
    where: { email: "demo@resonart.local" },
    update: {
      passwordHash: demoPasswordHash,
      slug: "atelier-demo",
      emailVerifiedAt: new Date()
    },
    create: {
      email: "demo@resonart.local",
      passwordHash: demoPasswordHash,
      slug: "atelier-demo",
      emailVerifiedAt: new Date()
    }
  });

  await prisma.$transaction([
    prisma.feedbackInteraction.deleteMany({
      where: {
        artwork: {
          artistId: artist.id
        }
      }
    }),
    prisma.publicSession.deleteMany({ where: { artistId: artist.id } }),
    prisma.artwork.deleteMany({ where: { artistId: artist.id } }),
    prisma.billingPurchase.deleteMany({ where: { artistId: artist.id } }),
    prisma.creditLedgerEntry.deleteMany({ where: { artistId: artist.id } }),
    prisma.refreshToken.deleteMany({ where: { artistId: artist.id } }),
    prisma.emailVerificationToken.deleteMany({ where: { artistId: artist.id } })
  ]);

  const artworks = await prisma.$transaction([
    prisma.artwork.create({
      data: {
        artistId: artist.id,
        title: "Silence minéral",
        imageUrl: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80",
        description: "Étude de texture et de lumière sur une surface presque lunaire."
      }
    }),
    prisma.artwork.create({
      data: {
        artistId: artist.id,
        title: "Rive intérieure",
        imageUrl: "https://images.unsplash.com/photo-1515405295579-ba7b45403062?auto=format&fit=crop&w=1200&q=80",
        description: "Une scène calme où l’eau sert de mémoire diffuse."
      }
    }),
    prisma.artwork.create({
      data: {
        artistId: artist.id,
        title: "Contour d’orage",
        imageUrl: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1200&q=80",
        description: "Recherche sur la tension entre densité sombre et lignes fragiles."
      }
    })
  ]);

  const [sessionA, sessionB, sessionC] = await prisma.$transaction([
    prisma.publicSession.create({
      data: {
        artistId: artist.id,
        tokenHash: "seed-public-session-a"
      }
    }),
    prisma.publicSession.create({
      data: {
        artistId: artist.id,
        tokenHash: "seed-public-session-b"
      }
    }),
    prisma.publicSession.create({
      data: {
        artistId: artist.id,
        tokenHash: "seed-public-session-c"
      }
    })
  ]);

  await prisma.feedbackInteraction.createMany({
    data: [
      {
        artworkId: artworks[0].id,
        publicSessionId: sessionA.id,
        interactionType: InteractionType.FEEDBACK,
        text: "J’y vois une matière silencieuse, presque méditative.",
        priceRange: PriceRange.BETWEEN_500_1500,
        purchaseIntent: true
      },
      {
        artworkId: artworks[1].id,
        publicSessionId: sessionA.id,
        interactionType: InteractionType.SKIP
      },
      {
        artworkId: artworks[1].id,
        publicSessionId: sessionB.id,
        interactionType: InteractionType.FEEDBACK,
        text: "L’image m’évoque un souvenir de départ, quelque chose de retenu.",
        priceRange: PriceRange.UNDER_500,
        purchaseIntent: false
      },
      {
        artworkId: artworks[2].id,
        publicSessionId: sessionC.id,
        interactionType: InteractionType.SKIP
      }
    ]
  });

  await prisma.creditLedgerEntry.createMany({
    data: [
      {
        artistId: artist.id,
        type: CreditLedgerEntryType.FREE_GRANT,
        amount: 100,
        reason: "Initial verified account grant",
        sourceReference: `free-grant:${artist.id}`
      },
      {
        artistId: artist.id,
        type: CreditLedgerEntryType.PURCHASE,
        amount: 500,
        reason: "Credit pack purchase",
        sourceReference: "stripe_checkout:seed_checkout_session_1",
        metadata: {
          amountCents: 500,
          currency: "eur"
        }
      },
      {
        artistId: artist.id,
        type: CreditLedgerEntryType.CONSUMPTION,
        amount: -1,
        reason: "Public campaign interaction",
        sourceReference: "interaction:seed-1"
      },
      {
        artistId: artist.id,
        type: CreditLedgerEntryType.CONSUMPTION,
        amount: -1,
        reason: "Public campaign interaction",
        sourceReference: "interaction:seed-2"
      },
      {
        artistId: artist.id,
        type: CreditLedgerEntryType.CONSUMPTION,
        amount: -1,
        reason: "Public campaign interaction",
        sourceReference: "interaction:seed-3"
      },
      {
        artistId: artist.id,
        type: CreditLedgerEntryType.CONSUMPTION,
        amount: -1,
        reason: "Public campaign interaction",
        sourceReference: "interaction:seed-4"
      }
    ]
  });

  await prisma.billingPurchase.create({
    data: {
      artistId: artist.id,
      stripeCheckoutSessionId: "seed_checkout_session_1",
      amountCents: 500,
      currency: "eur",
      creditsGranted: 500,
      status: BillingPurchaseStatus.COMPLETED,
      completedAt: new Date(),
      stripeCustomerEmail: artist.email
    }
  });

  console.log("Seed completed");
  console.log("Demo artist:", {
    email: "demo@resonart.local",
    password: "resonart-demo-password",
    slug: artist.slug
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
