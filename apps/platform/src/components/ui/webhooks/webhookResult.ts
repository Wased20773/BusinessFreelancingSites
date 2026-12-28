import { formatDateTime } from "@/lib/time/formatDateTime";
import type { WebhookJson } from "@/types/types";

type Result = Pick<WebhookJson, "lastSentAt" | "lastStatus" | "lastError">;

// "Delivered December 27, 2026 at 2:00 PM", "Failed (500) ..."
export function describeLastResult(webhook: Result): string {
  const { lastSentAt, lastStatus, lastError } = webhook;

  if (!lastSentAt) return "Nothing sent yet";

  const when = formatDateTime(lastSentAt, "date-time");
  const delivered =
    lastStatus !== null && lastStatus >= 200 && lastStatus < 300;

  return delivered
    ? `Delivered ${when}`
    : `Failed (${lastStatus ?? lastError ?? "No answer"}) ${when}`;
}
