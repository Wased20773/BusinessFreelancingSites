import { createHmac } from "node:crypto";

const OLD_SECRET_MS = 24 * 60 * 60 * 1000;

export type WebhookSecretInfo = {
  id: string;
  secretVersion: number;
  secretReplacedAt: Date | null;
};

export function hasWebhookSigningKey(): boolean {
  return (process.env.WEBHOOK_SIGNING_KEY ?? "").length >= 32;
}

// Made again whenever it's needed, so the database never holds a secret.
export function getWebhookSecret(id: string, version: number): string {
  if (!hasWebhookSigningKey()) {
    throw new Error("WEBHOOK_SIGNING_KEY is missing or under 32 characters");
  }

  const secret = createHmac("sha256", process.env.WEBHOOK_SIGNING_KEY!)
    .update(`${id}:${version}`)
    .digest("hex");

  return `whsec_${secret}`;
}

export function signMessage(
  secret: string,
  timestamp: string,
  body: string,
): string {
  return createHmac("sha256", secret)
    .update(`${timestamp}.${body}`)
    .digest("hex");
}

// The headers a client site checks. For a day after the secret is replaced,
// the old one signs too, so the site keeps working until it's updated.
export function signatureHeaders(
  webhook: WebhookSecretInfo,
  body: string,
  now = Date.now(),
): { "X-Webhook-Timestamp": string; "X-Webhook-Signature": string } {
  const { id, secretVersion, secretReplacedAt } = webhook;
  const timestamp = String(Math.floor(now / 1000));
  const versions = [secretVersion];

  if (
    secretVersion > 1 &&
    secretReplacedAt &&
    now - secretReplacedAt.getTime() < OLD_SECRET_MS
  ) {
    versions.push(secretVersion - 1);
  }

  return {
    "X-Webhook-Timestamp": timestamp,
    "X-Webhook-Signature": versions
      .map((version) =>
        signMessage(getWebhookSecret(id, version), timestamp, body),
      )
      .join(","),
  };
}
