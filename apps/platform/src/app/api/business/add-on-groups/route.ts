import { NextResponse } from "next/server";
import { getLocationResponse, rateLimiterRead } from "../../route_helper";
import { authenticateBusinessReadAccess } from "@/lib/auth/authenticateBusinessReadAccess";
import { AccessLevel } from "@business-freelancer/database";
import { PUBLIC_ADD_ON_GROUPS_QUERY } from "@/lib/businessData/selects";
import { cachedResponse } from "@/lib/redis/cachedResponse";

// GET /api/business/add-on-groups
// Every visible add-on at its base price. The dashboard uses its own route,
// which includes hidden ones.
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
      "/api/business/add-on-groups",
      () =>
        getLocationResponse(
          authentication.businessId,
          authentication.locationId,
          { addOnGroups: PUBLIC_ADD_ON_GROUPS_QUERY },
          "add-on group",
          { isDashboard },
        ),
    );
  } catch (error) {
    console.error("Failed to fetch add-on groups:", error);

    return NextResponse.json(
      { error: "Failed to fetch add-on groups" },
      { status: 500 },
    );
  }
}
