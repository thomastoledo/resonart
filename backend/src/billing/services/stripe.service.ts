import Stripe from "stripe";
import { env } from "@/infrastructure/config/env.js";
import { AppError } from "@/infrastructure/utils/errors.js";

class StripeService {
  private stripeClient = env.STRIPE_SECRET_KEY
    ? new Stripe(env.STRIPE_SECRET_KEY, {
        apiVersion: "2025-02-24.acacia"
      })
    : null;

  get isConfigured() {
    return Boolean(this.stripeClient && env.STRIPE_WEBHOOK_SECRET);
  }

  private get client() {
    if (!this.stripeClient) {
      throw new AppError(503, "STRIPE_NOT_CONFIGURED", "Stripe is not configured on this environment.");
    }

    return this.stripeClient;
  }

  async createCheckoutSession(input: { artistId: string; artistEmail: string }) {
    return this.client.checkout.sessions.create({
      mode: "payment",
      customer_email: input.artistEmail,
      client_reference_id: input.artistId,
      success_url: `${env.FRONTEND_URL}/billing/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${env.FRONTEND_URL}/billing/cancel`,
      metadata: {
        artistId: input.artistId,
        credits: String(env.STRIPE_CREDIT_PACK_CREDITS)
      },
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "eur",
            unit_amount: env.STRIPE_CREDIT_PACK_AMOUNT_CENTS,
            product_data: {
              name: "Resonart credit pack",
              description: `${env.STRIPE_CREDIT_PACK_CREDITS} interaction credits`
            }
          }
        }
      ]
    });
  }

  constructWebhookEvent(payload: Buffer, signature: string) {
    if (!env.STRIPE_WEBHOOK_SECRET) {
      throw new AppError(503, "STRIPE_NOT_CONFIGURED", "Stripe is not configured on this environment.");
    }

    return this.client.webhooks.constructEvent(payload, signature, env.STRIPE_WEBHOOK_SECRET);
  }
}

export const stripeService = new StripeService();
