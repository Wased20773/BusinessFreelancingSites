import { NextResponse } from "next/server";
import { AccessLevel } from "@business-freelancer/database";
import { authenticateBusinessReadAccess } from "@/lib/auth/authenticateBusinessReadAccess";
import { prisma } from "@/lib/prisma";
import { rateLimiterRead } from "@/app/api/route_helper";
import {
  LOCATION_FIELDS,
  locationFilter,
  SCHEDULE_DAYS_QUERY,
  sortDays,
} from "@/lib/businessData/selects";
import { cachedResponse } from "@/lib/redis/cachedResponse";

// GET /api/business/locations/schedule
export async function GET(request: Request): Promise<NextResponse> {
  try {
    const authentication = await authenticateBusinessReadAccess(request, [
      AccessLevel.developer,
      AccessLevel.owner,
      AccessLevel.admin,
      AccessLevel.staff,
    ]);

    if (authentication instanceof NextResponse) {
      return authentication;
    }

    const rateLimit = await rateLimiterRead(authentication);

    if (rateLimit instanceof NextResponse) return rateLimit;

    const isDashboard = authentication.authenticationType === "session";

    return await cachedResponse(
      {
        businessId: authentication.businessId,
        locationId: authentication.locationId,
        area: "schedule",
        copy: isDashboard ? "dashboard" : "public",
      },
      "/api/business/locations/schedule",
      async () => {
        const location = await prisma.location.findFirst({
          where: {
            id: authentication.locationId,
            businessId: authentication.businessId,
            ...locationFilter(isDashboard),
          },
          select: {
            ...LOCATION_FIELDS,
            days: SCHEDULE_DAYS_QUERY,
          },
        });

        if (!location) {
          return NextResponse.json(
            { error: "Location not found while fetching schedule data" },
            { status: 404 },
          );
        }

        sortDays(location.days);

        return NextResponse.json(location, { status: 200 });
      },
    );
  } catch (error) {
    console.error("Failed to fetch location schedule:", error);

    return NextResponse.json(
      { error: "Failed to fetch location schedule" },
      { status: 500 },
    );
  }
}
