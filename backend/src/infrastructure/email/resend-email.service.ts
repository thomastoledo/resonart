import { env } from "@/infrastructure/config/env.js";
import { verificationEmailHtml, verificationEmailSubject, verificationEmailText } from "@/infrastructure/email/templates.js";
import type { EmailService, SendVerificationEmailInput } from "@/infrastructure/email/types.js";
import { AppError } from "@/infrastructure/utils/errors.js";

export class ResendEmailService implements EmailService {
  async sendVerificationEmail(input: SendVerificationEmailInput) {
    if (!env.RESEND_API_KEY) {
      throw new AppError(500, "EMAIL_CONFIGURATION_ERROR", "Resend is not configured.");
    }

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: env.MAIL_FROM,
        to: [input.to],
        subject: verificationEmailSubject,
        html: verificationEmailHtml(input.verificationUrl),
        text: verificationEmailText(input.verificationUrl),
        tags: [
          {
            name: "category",
            value: "confirm_email"
          }
        ]
      })
    });

    if (!response.ok) {
      const payload = await response.text();
      throw new AppError(502, "EMAIL_DELIVERY_FAILED", "Unable to send verification email.", payload);
    }
  }
}
