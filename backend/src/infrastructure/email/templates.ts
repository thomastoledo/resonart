export const verificationEmailSubject = "Confirm your Resonart email";

export const verificationEmailText = (verificationUrl: string) => `Welcome to Resonart.

Please confirm your email address to activate your first credits and access your dashboard:
${verificationUrl}

If you did not create an account, you can ignore this message.`;
