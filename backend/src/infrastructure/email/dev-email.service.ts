import { logger } from "@/infrastructure/logger/logger.js";
import type { EmailService, SendVerificationEmailInput } from "@/infrastructure/email/types.js";

export class DevEmailService implements EmailService {
  async sendVerificationEmail(input: SendVerificationEmailInput) {
    logger.info(
      {
        emailPreview: {
          to: input.to,
          verificationUrl: input.verificationUrl
        }
      },
      "Development verification email"
    );
  }
}
