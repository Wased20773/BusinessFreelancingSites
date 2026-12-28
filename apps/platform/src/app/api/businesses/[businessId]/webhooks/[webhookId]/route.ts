import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseWebhookUrl } from "@/lib/webhooks/address";
import {
  findManagedWebhook,
  WEBHOOK_SELECT,
  type WebhookRouteContext,
} from "@/lib/webhooks/routeHelpers";

type UpdateWebhookBody = {
  name?: unknown;
  url?: unknown;
  isActive?: unknown;
};

// PATCH /api/businesses/[businessId]/webhooks/[webhookId]
export async function PATCH(
  request: Request,
  context: WebhookRouteContext,
): Promise<NextResponse> {
  try {
    const existing = await findManagedWebhook(request, context);
    if (existing instanceof NextResponse) return existing;

    const body = (await request.json()) as UpdateWebhookBody;
    const data: {
      name?: string;
      url?: string;
      isActive?: boolean;
      lastSentAt?: null;
      lastStatus?: null;
      lastError?: null;
    } = {};

    if (body.name !== undefined) {
      if (typeof body.name !== "string" || !body.name.trim()) {
        return NextResponse.json(
          { error: "Webhook name must be a non-empty string" },
          { status: 400 },
        );
      }

      data.name = body.name.trim();
    }

    if (body.isActive !== undefined) {
      if (typeof body.isActive !== "boolean") {
        return NextResponse.json(
          { error: "isActive must be a boolean" },
          { status: 400 },
        );
      }

      data.isActive = body.isActive;
    }

    if (body.url !== undefined) {
      const address = parseWebhookUrl(body.url);

      if ("error" in address) {
        return NextResponse.json({ error: address.error }, { status: 400 });
      }

      data.url = address.url;

      // The last result was about the old address.
      if (address.url !== existing.url) {
        data.lastSentAt = null;
        data.lastStatus = null;
        data.lastError = null;
      }
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json(
        { error: "Provide a name, url, or isActive value to update" },
        { status: 400 },
      );
    }

    const webhook = await prisma.webhook.update({
      where: { id: existing.id },
      data,
      select: WEBHOOK_SELECT,
    });

    return NextResponse.json(webhook, { status: 200 });
  } catch (error) {
    console.error("Failed to update webhook:", error);

    return NextResponse.json(
      { error: "Failed to update webhook" },
      { status: 500 },
    );
  }
}

// DELETE /api/businesses/[businessId]/webhooks/[webhookId]
export async function DELETE(
  request: Request,
  context: WebhookRouteContext,
): Promise<NextResponse> {
  try {
    const existing = await findManagedWebhook(request, context);
    if (existing instanceof NextResponse) return existing;

    await prisma.webhook.delete({ where: { id: existing.id } });

    return NextResponse.json(
      { message: "Webhook deleted successfully" },
      { status: 200 },
    );
  } catch (error) {
    console.error("Failed to delete webhook:", error);

    return NextResponse.json(
      { error: "Failed to delete webhook" },
      { status: 500 },
    );
  }
}
