import type { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { clearCache, type CacheGroup } from "@/lib/redis/cache";
import { hasCache } from "@/lib/redis/cacheClient";
import { sendWebhooksAfterSave } from "@/lib/webhooks/sendWebhooks";

type LocationArea = Extract<CacheGroup, { locationId: string }>["area"];

// "location" is the location itself: the locations list and all of its areas.
export type SavedArea = "business" | "location" | LocationArea;

const LOCATION_AREAS: LocationArea[] = [
  "schedule",
  "menu",
  "contacts",
  "socials",
];

async function clearBothCopies(
  group:
    | { businessId: string; area: "business" | "locations" }
    | { businessId: string; area: LocationArea; locationId: string },
) {
  await Promise.all([
    clearCache({ ...group, copy: "public" }),
    clearCache({ ...group, copy: "dashboard" }),
  ]);
}

export async function clearSavedArea(
  saved: SavedArea,
  businessId: string,
  locationId?: string,
): Promise<void> {
  if (!hasCache()) return;

  if (saved === "business") {
    return clearBothCopies({ businessId, area: "business" });
  }

  if (saved === "location") {
    await Promise.all([
      clearBothCopies({ businessId, area: "locations" }),
      ...(locationId
        ? LOCATION_AREAS.map((area) =>
            clearBothCopies({ businessId, area, locationId }),
          )
        : []),
    ]);
    return;
  }

  // A synced save can change any location, so clear this area for all of them.
  const locations = await prisma.location.findMany({
    where: { businessId },
    select: { id: true },
  });

  await Promise.all(
    locations.map(({ id }) =>
      clearBothCopies({ businessId, area: saved, locationId: id }),
    ),
  );
}

/*
 *   Wraps a save route, so the cache is cleared after the save and before
 *   the answer is sent. The next call reads the database again. Then the
 *   business's webhooks are sent in the background.
 **/
export function clearsCache<
  TContext extends {
    params: Promise<{ businessId: string; locationId?: string }>;
  },
>(
  saved: SavedArea,
  handler: (request: Request, context: TContext) => Promise<NextResponse>,
) {
  return async (request: Request, context: TContext): Promise<NextResponse> => {
    const response = await handler(request, context);

    // 4xx: nothing was saved. A 500 may have saved part of it.
    if (response.status >= 400 && response.status < 500) return response;

    // The save itself worked, so never report it as failed from here on.
    const { businessId, locationId } = await context.params;

    try {
      await clearSavedArea(saved, businessId, locationId);
    } catch (error) {
      console.error("Failed to clear the cache after a save:", error);
    }

    // After the clear, so client sites can't fetch the old answer again.
    try {
      sendWebhooksAfterSave(saved, businessId, locationId);
    } catch (error) {
      console.error("Failed to start the webhooks after a save:", error);
    }

    return response;
  };
}
