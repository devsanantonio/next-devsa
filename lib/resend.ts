import { Resend } from 'resend';

// Initialize Resend client
const resendApiKey = process.env.RESEND_API_KEY;

export const resend = resendApiKey ? new Resend(resendApiKey) : null;

// Email sender configuration
export const EMAIL_FROM = 'DEVSA <hello@send.devsa.community>';

// Where a reply to a public email goes. The From address cannot take one:
// send.devsa.community has no mailbox, and the domain's wildcard record routes
// its mail to Porkbun's parking server, so every "reply to this email" in the
// templates went nowhere until this was set. A reply goes to both the contact
// address the site publishes (lib/contact.ts) and the Gmail inbox alerts use,
// since the devsanantonio.com forwarder has dropped mail before (Jesse,
// 2026-12-16). DreamTech's speaker mail replies to DREAMTECH_REPLY_TO instead.
export const EMAIL_REPLY_TO: string[] = ['jesse@devsanantonio.com', 'jesseovr@gmail.com'];

// Helper to check if Resend is configured
export const isResendConfigured = (): boolean => {
  return !!resendApiKey && !resendApiKey.includes('your_');
};
