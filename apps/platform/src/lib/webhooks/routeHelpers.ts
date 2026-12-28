import { NextResponse } from "next/server";
import { AccessLevel } from "@business-freelancer/database";
import { authenticateBusinessAccess } from "@/lib/auth/authenticateBusinessAccess";
import { prisma } from "@/lib/prisma";
import { hasWebhookSigningKey } from "./signing";

export const WEBHOOK_SELECT = {
  id: true,
  businessId: true,
  name: true,
  url: true,
  isActive: true,
  secretReplacedAt: true,
  lastSentAt: true,
  lastStatus: true,
  lastError: true,
  createdAt: true,
  updatedAt: true,
} as const;

export type WebhookRouteContext = {
  params: Promise<{ businessId: string; webhookId: string }>;
};

// Checks the developer's access and that the webhook is this business's.
export async function findManagedWebhook(
  request: Request,
  { params }: WebhookRouteContext,
) {
  const { businessId, webhookId } = await params;

  if (!businessId || !webhookId) {
    return NextResponse.json(
      { error: "Missing businessId or webhookId" },
      { status: 400 },
    );
  }

  const authentication = await authenticateBusinessAccess(request, businessId, [
    AccessLevel.developer,
  ]);

  if (authentication instanceof NextResponse) return authentication;

  const webhook = await prisma.webhook.findFirst({
    where: { id: webhookId, businessId },
    select: { ...WEBHOOK_SELECT, secretVersion: true },
  });

  return (
    webhook ??
    NextResponse.json({ error: "Webhook not found" }, { status: 404 })
  );
}

export function signingKeyMissingResponse(): NextResponse | null {
  if (hasWebhookSigningKey()) return null;

  console.error("WEBHOOK_SIGNING_KEY is missing or under 32 characters");

  return NextResponse.json(
    { error: "Webhooks are not set up on this server yet" },
    { status: 503 },
  );
}
