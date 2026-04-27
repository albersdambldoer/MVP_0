/**
 * Resend transactional email — set RESEND_API_KEY and call from server only.
 */
export interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
}

export async function sendTransactionalEmail(
  _input: SendEmailInput,
): Promise<void> {
  throw new Error(
    "Resend not configured. Install `resend`, set RESEND_API_KEY, and implement sendTransactionalEmail.",
  );
}
