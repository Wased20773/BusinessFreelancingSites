import { Resend } from "resend";

function requireEnv(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} is missing. Add it to apps/platform/.env.local.`);
  }

  return value;
}

/*
 *   Server-only Resend client, created on first use (like getStripe), so
 *   tests and `next build` don't need a Resend key.
 **/
let client: Resend | null = null;

export function getResend(): Resend {
  client ??= new Resend(requireEnv("RESEND_API_KEY"));
  return client;
}

/*
 *   Where contact form messages go, and who they're sent from.
 *   CONTACT_EMAIL_FROM must use a domain verified in Resend, for example
 *   "Business Platform <contact@yourdomain.com>". Until a domain is
 *   verified, Resend only allows "onboarding@resend.dev", and only to the
 *   email address on your Resend account.
 **/
export function getContactEmailAddresses(): { to: string; from: string } {
  return {
    to: requireEnv("CONTACT_EMAIL_TO"),
    from: requireEnv("CONTACT_EMAIL_FROM"),
  };
}
