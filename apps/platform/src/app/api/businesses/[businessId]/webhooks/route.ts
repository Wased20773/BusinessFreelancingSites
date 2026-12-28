import { NextResponse } from "next/server";
import { AccessLevel } from "@business-freelancer/database";
import { authenticateBusinessAccess } from "@/lib/auth/authenticateBusinessAccess";
import {
  getBusinessPlan,
  planLimitResponse,
} from "@/lib/billing/getBusinessPlan";
import { prisma } from "@/lib/prisma";
import { parseWebhookUrl } from "@/lib/webhooks/address";
import {
  signingKeyMissingResponse,
  WEBHOOK_SELECT,
} from "@/lib/webhooks/routeHelpers";
import { getWebhookSecret } from "@/lib/webhooks/signing";

type RouteContext = { params: Promise<{ businessId: string }> };

// GET /api/businesses/[businessId]/webhooks
export async function GET(
  request: Request,
  { params }: RouteContext,
): Promise<NextResponse> {
  try {
    const { businessId } = await params;

    if (!businessId) {
      return NextResponse.json(
        { error: "Missing businessId" },
        { status: 400 },
      );
    }

    const authentication = await authenticateBusinessAccess(
      request,
      businessId,
      [
        AccessLevel.developer,
        AccessLevel.owner,
        AccessLevel.admin,
        AccessLevel.staff,
      ],
    );

    if (authentication instanceof NextResponse) return authentication;

    const webhooks = await prisma.webhook.findMany({
      where: { businessId },
      select: WEBHOOK_SELECT,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(webhooks, { status: 200 });
  } catch (error) {
    console.error("Failed to retrieve webhooks:", error);

    return NextResponse.json(
      { error: "Failed to retrieve webhooks" },
      { status: 500 },
    );
  }
}

// POST /api/businesses/[businessId]/webhooks
export async function POST(
  request: Request,
  { params }: RouteContext,
): Promise<NextResponse> {
  try {
    const { businessId } = await params;

    if (!businessId) {
      return NextResponse.json(
        { error: "Missing businessId" },
        { status: 400 },
      );
    }

    const authentication = await authenticateBusinessAccess(
      request,
      businessId,
      [AccessLevel.developer],
    );

    if (authentication instanceof NextResponse) return authentication;

    const body = (await request.json()) as { name?: unknown; url?: unknown };

    if (typeof body.name !== "string" || !body.name.trim()) {
      return NextResponse.json(
        { error: "Webhook name is required" },
        { status: 400 },
      );
    }

    const address = parseWebhookUrl(body.url);

    if ("error" in address) {
      return NextResponse.json({ error: address.error }, { status: 400 });
    }

    const keyMissing = signingKeyMissingResponse();
    if (keyMissing) return keyMissing;

    // Inactive ones count too, like API keys.
    const [{ limits }, webhookCount] = await Promise.all([
      getBusinessPlan(businessId),
      prisma.webhook.count({ where: { businessId } }),
    ]);

    if (webhookCount >= limits.maxWebhooks) {
      return planLimitResponse(
        `This business's plan allows ${limits.maxWebhooks} ${limits.maxWebhooks === 1 ? "webhook" : "webhooks"}. Upgrade the plan to add more.`,
      );
    }

    const { secretVersion, ...webhook } = await prisma.webhook.create({
      data: { businessId, name: body.name.trim(), url: address.url },
      select: { ...WEBHOOK_SELECT, secretVersion: true },
    });

    // The secret is only returned here and when it's replaced.
    return NextResponse.json(
      { webhook, secret: getWebhookSecret(webhook.id, secretVersion) },
      { status: 201 },
    );
  } catch (error) {
    console.error("Failed to create webhook:", error);

    return NextResponse.json(
      { error: "Failed to create webhook" },
      { status: 500 },
    );
  }
}
