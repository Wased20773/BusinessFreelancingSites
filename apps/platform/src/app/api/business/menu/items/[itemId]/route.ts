import { authenticateBusinessReadAccess } from "@/lib/auth/authenticateBusinessReadAccess";
import { getObjectUrl } from "@/lib/s3/get-url";
import { prisma } from "@/lib/prisma";
import { AccessLevel } from "@business-freelancer/database";
import { NextResponse } from "next/server";
import { rateLimiterRead } from "@/app/api/route_helper";
import {
  categoryFilter,
  itemFilter,
  locationFilter,
} from "@/lib/businessData/selects";
import {
  ADD_ON_LINKS_QUERY,
  resolveItemAddOns,
} from "@/lib/addOns/resolveAddOns";
import { cachedResponse } from "@/lib/redis/cachedResponse";

// TODO: Must support filtering with locationSlug, CategorySlug, and ItemSlug for easy client lookup
/*
 * Set to false to re-enable this route. A flag is used instead of an early
 * `return` so TypeScript keeps type-checking the code below; code after a bare
 * `return` is treated as unreachable and fails `next build`.
 */
// const ROUTE_DISABLED: boolean = true;

// GET /api/business/menu/items/[itemId]
export async function GET(
  request: Request,
  {
    params,
  }: {
    params: Promise<{
      itemId: string;
    }>;
  },
): Promise<NextResponse> {
  // if (ROUTE_DISABLED) {
  //   return NextResponse.json(
  //     {
  //       error:
  //         "This API path is currently being worked on and is therefor disabled. Please try again later",
  //     },
  //     { status: 404 },
  //   );
  // }

  try {
    const { itemId } = await params;

    if (!itemId) {
      return NextResponse.json({ error: "Missing item id" }, { status: 400 });
    }

    const authentication = await authenticateBusinessReadAccess(request, [
      AccessLevel.developer,
      AccessLevel.owner,
      AccessLevel.admin,
      AccessLevel.staff,
    ]);

    if (authentication instanceof NextResponse) return authentication;

    const rateLimit = await rateLimiterRead(authentication);

    if (rateLimit instanceof NextResponse) return rateLimit;

    const isDashboard = authentication.authenticationType === "session";

    return await cachedResponse(
      {
        businessId: authentication.businessId,
        locationId: authentication.locationId,
        area: "menu",
        copy: isDashboard ? "dashboard" : "public",
      },
      `/api/business/menu/items/${itemId}`,
      async () => {
        const item = await prisma.item.findFirst({
          where: {
            id: itemId,
            locationId: authentication.locationId,
            ...itemFilter(isDashboard),
            location: {
              businessId: authentication.businessId,
              ...locationFilter(isDashboard),
            },
            category: categoryFilter(isDashboard),
          },

          select: {
            id: true,
            locationId: true,
            categoryId: true,
            name: true,
            description: true,
            containsList: true,
            calories: true,
            price: true,
            order: true,
            isAvailable: true,
            slug: true,
            imageKey: true,
            originalImageKey: true,

            ...(isDashboard
              ? { isVisible: true, syncGroupId: true, isSynced: true }
              : {}),

            createdAt: true,
            updatedAt: true,
            addOnsVaryByOption: true,
            addOns: ADD_ON_LINKS_QUERY,
            options: {
              orderBy: {
                order: "asc",
              },
              select: {
                id: true,
                itemId: true,
                name: true,
                price: true,
                order: true,
                isAvailable: true,

                ...(isDashboard ? { syncGroupId: true, isSynced: true } : {}),

                createdAt: true,
                updatedAt: true,
                addOns: ADD_ON_LINKS_QUERY,
              },
            },
          },
        });

        if (!item) {
          return NextResponse.json(
            { error: "Item not found for this location" },
            { status: 404 },
          );
        }

        const imageUrl = item.imageKey
          ? await getObjectUrl(item.imageKey)
          : null;

        /*
         * The original image is only needed by the dashboard
         * so the user can reopen and adjust the crop.
         *
         * Public API-key requests do not need access to it.
         */
        const originalImageUrl =
          isDashboard && item.originalImageKey
            ? await getObjectUrl(item.originalImageKey)
            : null;

        /*
         * Add-ons come back as addOnGroups (see docs/add-ons-plan.md). The
         * dashboard also gets the saved links, so the item form can show them.
         */
        const itemWithImageUrl = {
          ...resolveItemAddOns(item, {
            keepSavedLinks: isDashboard,
            hideUnusedPrice: !isDashboard,
          }),
          imageKey: imageUrl,

          ...(isDashboard
            ? {
                originalImageKey: originalImageUrl,
              }
            : {
                originalImageKey: undefined,
              }),
        };

        return NextResponse.json(itemWithImageUrl, {
          status: 200,
        });
      },
    );
  } catch (error) {
    console.error("Failed to fetch item:", error);

    return NextResponse.json(
      { error: "Failed to fetch item" },
      { status: 500 },
    );
  }
}
