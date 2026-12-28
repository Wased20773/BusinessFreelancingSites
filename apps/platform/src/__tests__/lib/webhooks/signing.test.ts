/**
 * @jest-environment node
 */

import { createHmac, timingSafeEqual } from "node:crypto";
import sample from "./sample-message.json";
import {
  getWebhookSecret,
  signatureHeaders,
  signMessage,
} from "@/lib/webhooks/signing";

const HOUR = 60 * 60 * 1000;
const NOW = Date.parse("2026-12-27T20:00:00.000Z");
const BODY = '{"type":"data.changed"}';

// The code client sites copy from docs/webhooks-plan.md.
function isFromPlatform(
  body: string,
  timestamp: string,
  signatures: string,
  secret: string,
) {
  const isRecent = Math.abs(Date.now() / 1000 - Number(timestamp)) < 300;
  if (!isRecent || !signatures) return false;

  const expected = createHmac("sha256", secret)
    .update(`${timestamp}.${body}`)
    .digest();

  return signatures.split(",").some((signature) => {
    const received = Buffer.from(signature, "hex");

    return (
      received.length === expected.length && timingSafeEqual(received, expected)
    );
  });
}

function check(
  webhook: Parameters<typeof signatureHeaders>[0],
  secret: string,
  body = BODY,
) {
  const headers = signatureHeaders(webhook, BODY);

  return isFromPlatform(
    body,
    headers["X-Webhook-Timestamp"],
    headers["X-Webhook-Signature"],
    secret,
  );
}

describe("webhook signing", () => {
  const webhook = { id: "webhook-1", secretVersion: 1, secretReplacedAt: null };

  beforeEach(() => {
    process.env.WEBHOOK_SIGNING_KEY = "k".repeat(32);
    jest.useFakeTimers({ now: NOW });
  });

  afterEach(() => {
    jest.useRealTimers();
    delete process.env.WEBHOOK_SIGNING_KEY;
  });

  it("matches the saved sample message", () => {
    expect(signMessage(sample.secret, sample.timestamp, sample.body)).toBe(
      sample.signature,
    );
  });

  it("is accepted by the client site's check", () => {
    expect(check(webhook, getWebhookSecret("webhook-1", 1))).toBe(true);
  });

  it("is refused with a wrong secret or a changed body", () => {
    expect(check(webhook, getWebhookSecret("webhook-2", 1))).toBe(false);
    expect(check(webhook, getWebhookSecret("webhook-1", 1), "{}")).toBe(false);
  });

  it("is refused once it's older than 5 minutes", () => {
    const headers = signatureHeaders(webhook, BODY);
    jest.setSystemTime(NOW + 6 * 60 * 1000);

    expect(
      isFromPlatform(
        BODY,
        headers["X-Webhook-Timestamp"],
        headers["X-Webhook-Signature"],
        getWebhookSecret("webhook-1", 1),
      ),
    ).toBe(false);
  });

  it("keeps the old secret working for 24 hours after a replacement", () => {
    const replaced = {
      id: "webhook-1",
      secretVersion: 2,
      secretReplacedAt: new Date(NOW),
    };
    const oldSecret = getWebhookSecret("webhook-1", 1);
    const newSecret = getWebhookSecret("webhook-1", 2);

    jest.setSystemTime(NOW + 23 * HOUR);
    expect(check(replaced, oldSecret)).toBe(true);
    expect(check(replaced, newSecret)).toBe(true);

    jest.setSystemTime(NOW + 24 * HOUR);
    expect(check(replaced, oldSecret)).toBe(false);
    expect(check(replaced, newSecret)).toBe(true);
  });

  it("refuses to make a secret without a long enough key", () => {
    process.env.WEBHOOK_SIGNING_KEY = "short";

    expect(() => getWebhookSecret("webhook-1", 1)).toThrow(
      "WEBHOOK_SIGNING_KEY",
    );
  });
});
