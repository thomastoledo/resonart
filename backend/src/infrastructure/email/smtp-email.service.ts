import nodemailer from "nodemailer";
import { env } from "@/infrastructure/config/env.js";
import { verificationEmailSubject, verificationEmailText } from "@/infrastructure/email/templates.js";
import type { EmailService, SendVerificationEmailInput } from "@/infrastructure/email/types.js";

export class SmtpEmailService implements EmailService {
  private transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE,
    auth: env.SMTP_USER
      ? {
          user: env.SMTP_USER,
          pass: env.SMTP_PASS
        }
      : undefined
  });

  async sendVerificationEmail(input: SendVerificationEmailInput) {
    await this.transporter.sendMail({
      from: env.MAIL_FROM,
      to: input.to,
      subject: verificationEmailSubject,
      text: verificationEmailText(input.verificationUrl)
    });
  }
}
