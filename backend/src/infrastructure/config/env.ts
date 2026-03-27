import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const normalizedProcessEnv = {
  ...process.env,
  DIRECT_URL: process.env.DIRECT_URL ?? process.env.DATABASE_URL,
  FRONTEND_URL: process.env.FRONTEND_URL ?? process.env.APP_BASE_URL,
  CORS_ORIGINS: process.env.CORS_ORIGINS ?? process.env.APP_BASE_URL ?? process.env.FRONTEND_URL,
  ACCESS_TOKEN_SECRET: process.env.ACCESS_TOKEN_SECRET ?? process.env.JWT_ACCESS_SECRET,
  COOKIE_SIGNING_SECRET: process.env.COOKIE_SIGNING_SECRET ?? process.env.COOKIE_SECRET,
  PUBLIC_SESSION_COOKIE_SIGNING_SECRET:
    process.env.PUBLIC_SESSION_COOKIE_SIGNING_SECRET ??
    process.env.COOKIE_SECRET ??
    process.env.COOKIE_SIGNING_SECRET,
  MAIL_FROM: process.env.MAIL_FROM ?? "Resonart <hello@resonart.app>"
};

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  DATABASE_URL: z.string().min(1),
  DIRECT_URL: z.string().min(1),
  FRONTEND_URL: z.string().url(),
  CORS_ORIGINS: z.string().min(1),
  ACCESS_TOKEN_SECRET: z.string().min(32),
  COOKIE_SIGNING_SECRET: z.string().min(32),
  PUBLIC_SESSION_COOKIE_SIGNING_SECRET: z.string().min(32),
  ACCESS_TOKEN_TTL_MINUTES: z.coerce.number().int().min(5).max(60).default(15),
  REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().min(1).max(90).default(30),
  EMAIL_VERIFICATION_TTL_HOURS: z.coerce.number().int().min(1).max(168).default(24),
  MAIL_PROVIDER: z.enum(["dev", "smtp", "resend"]).default("dev"),
  MAIL_FROM: z.string().min(1),
  SMTP_HOST: z.string().default("localhost"),
  SMTP_PORT: z.coerce.number().int().positive().default(1025),
  SMTP_SECURE: z
    .enum(["true", "false"])
    .default("false")
    .transform((value) => value === "true"),
  SMTP_USER: z.string().optional().default(""),
  SMTP_PASS: z.string().optional().default(""),
  RESEND_API_KEY: z.string().optional().default(""),
  APP_BASE_URL: z.string().url(),
  API_BASE_URL: z.string().url(),
  STRIPE_SECRET_KEY: z.string().optional().default(""),
  STRIPE_WEBHOOK_SECRET: z.string().optional().default(""),
  STRIPE_CREDIT_PACK_AMOUNT_CENTS: z.coerce.number().int().positive().default(500),
  STRIPE_CREDIT_PACK_CREDITS: z.coerce.number().int().positive().default(500),
  FREE_CREDIT_GRANT: z.coerce.number().int().positive().default(100),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace"]).default("info"),
  TRUST_PROXY: z
    .enum(["true", "false"])
    .default("false")
    .transform((value) => value === "true")
});

const parsed = envSchema.safeParse(normalizedProcessEnv);

if (!parsed.success) {
  console.error("Invalid environment configuration", parsed.error.flatten().fieldErrors);
  process.exit(1);
}

const corsOrigins = parsed.data.CORS_ORIGINS.split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

export const env = {
  ...parsed.data,
  corsOrigins,
  isProduction: parsed.data.NODE_ENV === "production",
  isDevelopment: parsed.data.NODE_ENV === "development"
};
