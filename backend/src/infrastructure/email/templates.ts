export const verificationEmailSubject = "Confirm your Resonart email";

export const verificationEmailText = (verificationUrl: string) => `Welcome to Resonart.

Please confirm your email address to activate your first credits and access your dashboard:
${verificationUrl}

If you did not create an account, you can ignore this message.`;

export const verificationEmailHtml = (verificationUrl: string) => `
  <div style="font-family: Avenir Next, Segoe UI, sans-serif; background: #f7f2eb; padding: 32px; color: #201b17;">
    <div style="max-width: 560px; margin: 0 auto; background: #fffaf5; border: 1px solid rgba(83,61,49,0.12); border-radius: 24px; padding: 32px;">
      <div style="font-family: Iowan Old Style, Georgia, serif; font-size: 28px; margin-bottom: 16px;">Resonart</div>
      <p style="margin: 0 0 16px;">Welcome to Resonart.</p>
      <p style="margin: 0 0 24px;">
        Please confirm your email address to activate your first credits and access your dashboard.
      </p>
      <p style="margin: 0 0 24px;">
        <a href="${verificationUrl}" style="display: inline-block; background: #6a4a3a; color: #fff8f1; text-decoration: none; padding: 12px 18px; border-radius: 999px;">Confirm email</a>
      </p>
      <p style="margin: 0 0 12px; color: #6d625a;">If the button does not work, use this link:</p>
      <p style="margin: 0 0 16px; word-break: break-word;">
        <a href="${verificationUrl}" style="color: #6a4a3a;">${verificationUrl}</a>
      </p>
      <p style="margin: 0; color: #6d625a;">If you did not create an account, you can ignore this message.</p>
    </div>
  </div>
`;
