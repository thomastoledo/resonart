export type SendVerificationEmailInput = {
  to: string;
  verificationUrl: string;
};

export interface EmailService {
  sendVerificationEmail(input: SendVerificationEmailInput): Promise<void>;
}
