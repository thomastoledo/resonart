import { env } from "@/infrastructure/config/env.js";
import { DevEmailService } from "@/infrastructure/email/dev-email.service.js";
import { ResendEmailService } from "@/infrastructure/email/resend-email.service.js";
import { SmtpEmailService } from "@/infrastructure/email/smtp-email.service.js";
import type { EmailService } from "@/infrastructure/email/types.js";

export const emailService: EmailService =
  env.MAIL_PROVIDER === "smtp"
    ? new SmtpEmailService()
    : env.MAIL_PROVIDER === "resend"
      ? new ResendEmailService()
      : new DevEmailService();
