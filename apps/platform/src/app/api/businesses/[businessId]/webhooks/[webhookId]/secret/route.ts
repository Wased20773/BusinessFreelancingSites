import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  findManagedWebhook,
  signingKeyMissingResponse,
  WEBHOOK_SELECT,
  type WebhookRouteContext,
} from "@/lib/webhooks/routeHelpers";
import { getWebhookSecret } from "@/lib/webhooks/signing";

// POST /api/businesses/[businessId]/webhooks/[webhookId]/secret
export async function POST(
  request: Request,
  context: WebhookRouteContext,
): Promise<NextResponse> {
  try {
    const existing = await findManagedWebhook(request, context);
    if (existing instanceof NextResponse) return existing;

    const keyMissing = signingKeyMissingResponse();
    if (keyMissing) return keyMissing;

    const { secretVersion, ...webhook } = await prisma.webhook.update({
      where: { id: existing.id },
      data: { secretVersion: { increment: 1 }, secretReplacedAt: new Date() },
      select: { ...WEBHOOK_SELECT, secretVersion: true },
    });

    return NextResponse.json(
      { webhook, secret: getWebhookSecret(webhook.id, secretVersion) },
      { status: 200 },
    );
  } catch (error) {
    console.error("Failed to replace webhook secret:", error);

    return NextResponse.json(
      { error: "Failed to replace webhook secret" },
      { status: 500 },
    );
  }
}
