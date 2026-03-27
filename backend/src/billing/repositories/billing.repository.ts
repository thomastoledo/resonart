import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "@/infrastructure/prisma/client.js";

type DbClient = PrismaClient | Prisma.TransactionClient;

class BillingRepository {
  async getCreditBalance(artistId: string, db: DbClient = prisma) {
    const result = await db.creditLedgerEntry.aggregate({
      where: { artistId },
      _sum: { amount: true }
    });

    return result._sum.amount ?? 0;
  }

  async createCreditLedgerEntry(data: Prisma.CreditLedgerEntryUncheckedCreateInput, db: DbClient = prisma) {
    return db.creditLedgerEntry.create({ data });
  }

  async listCreditLedgerEntries(artistId: string, db: DbClient = prisma) {
    return db.creditLedgerEntry.findMany({
      where: { artistId },
      orderBy: { createdAt: "desc" }
    });
  }

  async createPurchase(data: Prisma.BillingPurchaseUncheckedCreateInput, db: DbClient = prisma) {
    return db.billingPurchase.create({ data });
  }

  async findPurchaseBySessionId(stripeCheckoutSessionId: string, db: DbClient = prisma) {
    return db.billingPurchase.findUnique({
      where: { stripeCheckoutSessionId }
    });
  }

  async updatePurchaseBySessionId(
    stripeCheckoutSessionId: string,
    data: Prisma.BillingPurchaseUpdateInput,
    db: DbClient = prisma
  ) {
    return db.billingPurchase.update({
      where: { stripeCheckoutSessionId },
      data
    });
  }

  async listPurchases(artistId: string, db: DbClient = prisma) {
    return db.billingPurchase.findMany({
      where: { artistId },
      orderBy: { createdAt: "desc" }
    });
  }

  async createProcessedWebhookEvent(
    data: Prisma.ProcessedWebhookEventUncheckedCreateInput,
    db: DbClient = prisma
  ) {
    return db.processedWebhookEvent.create({ data });
  }
}

export const billingRepository = new BillingRepository();
