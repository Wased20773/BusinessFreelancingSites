import { NextResponse } from "next/server";
import { getLocationResponse, rateLimiterRead } from "../../route_helper";
import { authenticateBusinessReadAccess } from "@/lib/auth/authenticateBusinessReadAccess";
import { AccessLevel } from "@business-freelancer/database";
import { categoryFilter } from "@/lib/businessData/selects";
import { cachedResponse } from "@/lib/redis/cachedResponse";

// GET /api/business/categories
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
      "/api/business/categories",
      async () => {
        return await getLocationResponse(
          authentication.businessId,
          authentication.locationId,
          {
            categories: {
              where: { parentId: null, ...categoryFilter(isDashboard) },
              orderBy: { order: "asc" },
              select: {
                id: true,
                locationId: true,
                name: true,
                description: true,
                order: true,
                subcategories: {
                  where: categoryFilter(isDashboard),
                  orderBy: { order: "asc" },
                  select: {
                    id: true,
                    locationId: true,
                    parentId: true,
                    name: true,
                    description: true,
                    order: true,

                    ...(isDashboard
                      ? { isVisible: true, syncGroupId: true, isSynced: true }
                      : {}),

                    createdAt: true,
                    updatedAt: true,
                  },
                },

                ...(isDashboard
                  ? { isVisible: true, syncGroupId: true, isSynced: true }
                  : {}),

                createdAt: true,
                updatedAt: true,
              },
            },
          },
          "category",
          { isDashboard },
        );
      },
    );
  } catch (error) {
    console.error("Failed to fetch business menu categories:", error);

    return NextResponse.json(
      { error: "Failed to fetch business menu categories" },
      { status: 500 },
    );
  }
}
