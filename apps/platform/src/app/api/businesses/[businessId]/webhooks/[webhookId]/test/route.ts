import { NextResponse } from "next/server";
import { consumeToken } from "@/lib/redis/tokenBucket";
import {
  findManagedWebhook,
  signingKeyMissingResponse,
  type WebhookRouteContext,
} from "@/lib/webhooks/routeHelpers";
import { createMessage, deliver } from "@/lib/webhooks/sendWebhooks";

const TESTS_PER_MINUTE = 10;

// POST /api/businesses/[businessId]/webhooks/[webhookId]/test
export async function POST(
  request: Request,
  context: WebhookRouteContext,
): Promise<NextResponse> {
  try {
    const webhook = await findManagedWebhook(request, context);
    if (webhook instanceof NextResponse) return webhook;

    const keyMissing = signingKeyMissingResponse();
    if (keyMissing) return keyMissing;

    const { allowed } = await consumeToken({
      key: `webhook-test:${webhook.businessId}`,
      capacity: TESTS_PER_MINUTE,
      tokensPerMinute: TESTS_PER_MINUTE,
    });

    if (!allowed) {
      return NextResponse.json(
        { error: "Too many tests. Wait a moment and try again." },
        { status: 429 },
      );
    }

    // One try only, since someone is waiting for the result.
    const result = await deliver(webhook, createMessage("test"), {
      retry: false,
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("Failed to send test webhook:", error);

    return NextResponse.json(
      { error: "Failed to send the test message" },
      { status: 500 },
    );
  }
}
