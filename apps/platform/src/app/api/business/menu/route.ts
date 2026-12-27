import { getLocationResponse, rateLimiterRead } from "../../route_helper";
import { authenticateBusinessReadAccess } from "@/lib/auth/authenticateBusinessReadAccess";
import { NextResponse } from "next/server";
import { AccessLevel } from "@business-freelancer/database";
import { resolveMenuAddOns } from "@/lib/addOns/resolveAddOns";
import { menuCategoriesQuery } from "@/lib/businessData/selects";
import { cachedResponse } from "@/lib/redis/cachedResponse";

// GET /api/business/menu
export async function GET(request: Request): Promise<NextResponse> {
  try {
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
      "/api/business/menu",
      async () => {
        return await getLocationResponse(
          authentication.businessId,
          authentication.locationId,
          {
            // Parent categories, with their items and subcategories.
            categories: menuCategoriesQuery(isDashboard),
          },
          "menu",
          {
            isDashboard,
            signImages: true,
            transform: (location) =>
              resolveMenuAddOns(location, { hideUnusedPrice: !isDashboard }),
          },
        );
      },
    );
  } catch (error) {
    console.error("Failed to fetch business menu:", error);

    return NextResponse.json(
      { error: "Failed to fetch business menu" },
      { status: 500 },
    );
  }
}
