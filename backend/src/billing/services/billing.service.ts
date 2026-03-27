import type { Prisma } from "@prisma/client";
import type Stripe from "stripe";
import { artistsRepository } from "@/artists/repositories/artists.repository.js";
import { billingRepository } from "@/billing/repositories/billing.repository.js";
import { stripeService } from "@/billing/services/stripe.service.js";
import { env } from "@/infrastructure/config/env.js";
import { prisma } from "@/infrastructure/prisma/client.js";
import { AppError } from "@/infrastructure/utils/errors.js";

const isUniqueConstraintError = (error: unknown) =>
  typeof error === "object" &&
  error !== null &&
  "code" in error &&
  (error as { code?: string }).code === "P2002";

export class BillingService {
  async getCreditsSummary(artistId: string) {
    const [balance, purchases] = await Promise.all([
      billingRepository.getCreditBalance(artistId),
      billingRepository.listPurchases(artistId)
    ]);

    return {
      balance,
      packAmountCents: env.STRIPE_CREDIT_PACK_AMOUNT_CENTS,
      packCredits: env.STRIPE_CREDIT_PACK_CREDITS,
      purchases
    };
  }

  async getBalance(artistId: string) {
    return billingRepository.getCreditBalance(artistId);
  }

  async consumeCredit(
    input: {
      artistId: string;
      sourceReference: string;
      reason: string;
      metadata?: Prisma.InputJsonValue;
    },
    db: Prisma.TransactionClient = prisma
  ) {
    const balance = await billingRepository.getCreditBalance(input.artistId, db);

    if (balance < 1) {
      throw new AppError(
        402,
        "CAMPAIGN_SUSPENDED",
        "This public campaign is temporarily suspended while credits are replenished."
      );
    }

    return billingRepository.createCreditLedgerEntry(
      {
        artistId: input.artistId,
        type: "CONSUMPTION",
        amount: -1,
        reason: input.reason,
        sourceReference: input.sourceReference,
        metadata: input.metadata
      },
      db
    );
  }

  async createCheckoutSession(artistId: string) {
    const artist = await artistsRepository.findById(artistId);

    if (!artist) {
      throw new AppError(404, "ARTIST_NOT_FOUND", "Artist account was not found.");
    }

    const session = await stripeService.createCheckoutSession({
      artistId: artist.id,
      artistEmail: artist.email
    });

    await billingRepository.createPurchase({
      artistId: artist.id,
      stripeCheckoutSessionId: session.id,
      amountCents: env.STRIPE_CREDIT_PACK_AMOUNT_CENTS,
      currency: "eur",
      creditsGranted: env.STRIPE_CREDIT_PACK_CREDITS,
      status: "PENDING",
      metadata: {
        checkoutUrl: session.url
      }
    });

    return {
      checkoutUrl: session.url,
      sessionId: session.id
    };
  }

  async listHistory(artistId: string) {
    return billingRepository.listPurchases(artistId);
  }

  async handleWebhook(payload: Buffer, signature: string) {
    const event = stripeService.constructWebhookEvent(payload, signature);

    switch (event.type) {
      case "checkout.session.completed":
        return this.handleCheckoutCompleted(event);
      case "checkout.session.expired":
        return this.handleCheckoutExpired(event);
      default:
        return {
          received: true,
          ignored: true
        };
    }
  }

  private async handleCheckoutCompleted(event: Stripe.Event) {
    const session = event.data.object as Stripe.Checkout.Session;
    if (session.payment_status !== "paid") {
      return {
        received: true,
        ignored: true
      };
    }

    try {
      await prisma.$transaction(async (db) => {
        await billingRepository.createProcessedWebhookEvent(
          {
            provider: "stripe",
            eventId: event.id,
            type: event.type,
            payload: event as unknown as Prisma.InputJsonValue
          },
          db
        );

        let purchase = await billingRepository.findPurchaseBySessionId(session.id, db);

        if (!purchase) {
          const artistId = session.metadata?.artistId ?? session.client_reference_id;
          if (!artistId) {
            throw new AppError(400, "INVALID_STRIPE_METADATA", "Stripe metadata is incomplete.");
          }

          purchase = await billingRepository.createPurchase(
            {
              artistId,
              stripeCheckoutSessionId: session.id,
              amountCents: env.STRIPE_CREDIT_PACK_AMOUNT_CENTS,
              currency: session.currency ?? "eur",
              creditsGranted: env.STRIPE_CREDIT_PACK_CREDITS,
              status: "PENDING"
            },
            db
          );
        }

        await billingRepository.updatePurchaseBySessionId(
          session.id,
          {
            status: "COMPLETED",
            stripePaymentIntentId:
              typeof session.payment_intent === "string" ? session.payment_intent : undefined,
            stripeCustomerEmail: session.customer_details?.email ?? purchase.stripeCustomerEmail,
            completedAt: new Date(),
            metadata: {
              ...(typeof purchase.metadata === "object" && purchase.metadata ? purchase.metadata : {}),
              stripeStatus: session.status,
              amountTotal: session.amount_total
            }
          },
          db
        );

        await billingRepository.createCreditLedgerEntry(
          {
            artistId: purchase.artistId,
            type: "PURCHASE",
            amount: purchase.creditsGranted,
            reason: "Stripe credit pack purchase",
            sourceReference: `stripe_checkout:${session.id}`,
            metadata: {
              amountCents: purchase.amountCents,
              currency: purchase.currency
            }
          },
          db
        );
      });
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        return {
          received: true,
          ignored: true
        };
      }

      throw error;
    }

    return {
      received: true,
      processed: true
    };
  }

  private async handleCheckoutExpired(event: Stripe.Event) {
    const session = event.data.object as Stripe.Checkout.Session;

    try {
      await prisma.$transaction(async (db) => {
        await billingRepository.createProcessedWebhookEvent(
          {
            provider: "stripe",
            eventId: event.id,
            type: event.type,
            payload: event as unknown as Prisma.InputJsonValue
          },
          db
        );

        const purchase = await billingRepository.findPurchaseBySessionId(session.id, db);
        if (!purchase) {
          return;
        }

        await billingRepository.updatePurchaseBySessionId(
          session.id,
          {
            status: "CANCELLED",
            metadata: {
              ...(typeof purchase.metadata === "object" && purchase.metadata ? purchase.metadata : {}),
              stripeStatus: session.status
            }
          },
          db
        );
      });
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        return {
          received: true,
          ignored: true
        };
      }

      throw error;
    }

    return {
      received: true,
      processed: true
    };
  }
}

export const billingService = new BillingService();
