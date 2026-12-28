import { randomUUID } from "node:crypto";
import { after } from "next/server";
import { prisma } from "@/lib/prisma";
import type { SavedArea } from "@/lib/redis/clearsCache";
import { postToWebhook, type PostResult } from "./postToWebhook";
import { signatureHeaders, type WebhookSecretInfo } from "./signing";

const RETRY_WAITS_MS = [5_000, 30_000];

export type WebhookTarget = WebhookSecretInfo & { url: string };

export type WebhookMessage = {
  id: string;
  version: 1;
  type: "data.changed" | "test";
  areas: string[];
  locationIds: string[];
  createdAt: string;
};

export const WEBHOOK_TARGET_SELECT = {
  id: true,
  url: true,
  secretVersion: true,
  secretReplacedAt: true,
} as const;

export function createMessage(
  type: WebhookMessage["type"],
  areas: string[] = [],
  locationIds: string[] = [],
): WebhookMessage {
  return {
    id: randomUUID(),
    version: 1,
    type,
    areas,
    locationIds,
    createdAt: new Date().toISOString(),
  };
}

const isDelivered = ({ status }: PostResult) =>
  status !== null && status >= 200 && status < 300;

// Other answers, like a wrong secret (401), would only fail again.
const canRetry = ({ status, error }: PostResult) =>
  status === null
    ? error !== "Address not allowed"
    : status >= 500 || status === 408 || status === 429;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function deliver(
  webhook: WebhookTarget,
  message: WebhookMessage,
  { retry }: { retry: boolean },
): Promise<PostResult & { delivered: boolean }> {
  const body = JSON.stringify(message);

  // Signed again on every try, so a late one isn't refused as old.
  const send = () =>
    postToWebhook(webhook.url, signatureHeaders(webhook, body), body);

  let result = await send();

  for (const ms of retry ? RETRY_WAITS_MS : []) {
    if (isDelivered(result) || !canRetry(result)) break;

    // Up to 20% longer, so failed messages don't all return at once.
    await wait(ms * (1 + Math.random() * 0.2));
    result = await send();
  }

  // updateMany: the webhook may have been deleted in the meantime.
  await prisma.webhook.updateMany({
    where: { id: webhook.id },
    data: {
      lastSentAt: new Date(),
      lastStatus: result.status,
      lastError: result.error,
    },
  });

  return { ...result, delivered: isDelivered(result) };
}

async function describeSave(
  saved: SavedArea,
  businessId: string,
  locationId?: string,
): Promise<{ areas: string[]; locationIds: string[] }> {
  if (saved === "business") return { areas: ["business"], locationIds: [] };

  if (saved === "location") {
    return locationId
      ? {
          areas: ["locations", "schedule", "menu", "contacts", "socials"],
          locationIds: [locationId],
        }
      : { areas: ["locations"], locationIds: [] };
  }

  // It may be a synced save, so list every location.
  const locations = await prisma.location.findMany({
    where: { businessId },
    select: { id: true },
  });

  return { areas: [saved], locationIds: locations.map(({ id }) => id) };
}

export async function sendWebhooks(
  saved: SavedArea,
  businessId: string,
  locationId?: string,
): Promise<void> {
  const webhooks = await prisma.webhook.findMany({
    where: { businessId, isActive: true },
    select: WEBHOOK_TARGET_SELECT,
  });

  if (webhooks.length === 0) return;

  const { areas, locationIds } = await describeSave(
    saved,
    businessId,
    locationId,
  );
  const message = createMessage("data.changed", areas, locationIds);

  const results = await Promise.allSettled(
    webhooks.map((webhook) => deliver(webhook, message, { retry: true })),
  );

  for (const result of results) {
    if (result.status === "rejected") {
      console.error("Failed to send a webhook:", result.reason);
    }
  }
}

// Runs once the owner has their answer, so a slow site never delays a save.
export function sendWebhooksAfterSave(
  saved: SavedArea,
  businessId: string,
  locationId?: string,
): void {
  after(async () => {
    try {
      await sendWebhooks(saved, businessId, locationId);
    } catch (error) {
      console.error("Failed to send webhooks after a save:", error);
    }
  });
}
