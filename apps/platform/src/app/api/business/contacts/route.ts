import { NextResponse } from "next/server";
import { getLocationResponse, rateLimiterRead } from "../../route_helper";
import { authenticateBusinessReadAccess } from "@/lib/auth/authenticateBusinessReadAccess";
import { AccessLevel } from "@business-freelancer/database";
import { contactsQuery } from "@/lib/businessData/selects";
import { cachedResponse } from "@/lib/redis/cachedResponse";

// GET /api/business/contacts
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
        area: "contacts",
        copy: isDashboard ? "dashboard" : "public",
      },
      "/api/business/contacts",
      async () => {
        return await getLocationResponse(
          authentication.businessId,
          authentication.locationId,
          {
            contacts: contactsQuery(isDashboard),
          },
          "contact",
          { isDashboard },
        );
      },
    );
  } catch (error) {
    console.error("Failed to fetch business contacts:", error);

    return NextResponse.json(
      { error: "Failed to fetch business contacts" },
      { status: 500 },
    );
  }
}
