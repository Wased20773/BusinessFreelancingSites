import { NextResponse } from "next/server";
import { authenticateBusinessReadAccess } from "@/lib/auth/authenticateBusinessReadAccess";
import { prisma } from "@/lib/prisma";
import { AccessLevel } from "@business-freelancer/database";
import { rateLimiterRead, signImageKeys } from "../route_helper";
import { BUSINESS_FIELDS } from "@/lib/businessData/selects";
import { cachedResponse } from "@/lib/redis/cachedResponse";

// GET /api/business
export async function GET(request: Request): Promise<NextResponse> {
  try {
    const authentication = await authenticateBusinessReadAccess(
      request,
      [
        AccessLevel.developer,
        AccessLevel.owner,
        AccessLevel.admin,
        AccessLevel.staff,
      ],
      {
        requireLocation: false,
      },
    );

    if (authentication instanceof NextResponse) return authentication;

    const rateLimit = await rateLimiterRead(authentication);

    if (rateLimit instanceof NextResponse) return rateLimit;

    const isDashboard = authentication.authenticationType === "session";

    return await cachedResponse(
      {
        businessId: authentication.businessId,
        area: "business",
        copy: isDashboard ? "dashboard" : "public",
      },
      "/api/business",
      async () => {
        const business = await prisma.business.findUnique({
          where: {
            id: authentication.businessId,
          },
          select: BUSINESS_FIELDS,
        });

        if (!business) {
          return NextResponse.json(
            { error: "Business not found" },
            { status: 404 },
          );
        }

        return NextResponse.json(await signImageKeys(business), {
          status: 200,
        });
      },
    );
  } catch (error) {
    console.error("Failed to fetch business:", error);

    return NextResponse.json(
      { error: "Failed to fetch business" },
      { status: 500 },
    );
  }
}
