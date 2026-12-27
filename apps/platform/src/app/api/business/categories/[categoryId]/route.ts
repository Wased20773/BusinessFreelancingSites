import { NextResponse } from "next/server";
import {
  ADD_ON_LINKS_QUERY,
  resolveMenuAddOns,
} from "@/lib/addOns/resolveAddOns";
import { getLocationResponse, rateLimiterRead } from "../../../route_helper";
import { authenticateBusinessReadAccess } from "@/lib/auth/authenticateBusinessReadAccess";
import { AccessLevel } from "@business-freelancer/database";
import { categoryFilter, itemFilter } from "@/lib/businessData/selects";
import { cachedResponse } from "@/lib/redis/cachedResponse";

// GET /api/business/categories/[categoryId]
export async function GET(
  request: Request,
  { params }: { params: Promise<{ categoryId: string }> },
): Promise<NextResponse> {
  try {
    const { categoryId } = await params;

    if (!categoryId) {
      return NextResponse.json(
        { error: "Missing category id" },
        { status: 400 },
      );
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
      `/api/business/categories/${categoryId}`,
      async () => {
        return await getLocationResponse(
          authentication.businessId,
          authentication.locationId,
          {
            categories: {
              // Parent category at the root level.
              where: { id: categoryId, ...categoryFilter(isDashboard) },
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

                // Parent category items
                items: {
                  where: itemFilter(isDashboard),
                  orderBy: {
                    order: "asc",
                  },

                  select: {
                    id: true,
                    locationId: true,
                    categoryId: true,
                    ...(isDashboard ? { isVisible: true } : {}),
                    name: true,
                    description: true,
                    containsList: true,
                    calories: true,
                    price: true,
                    order: true,
                    isAvailable: true,
                    slug: true,
                    imageKey: true,
                    createdAt: true,
                    updatedAt: true,
                    // Resolved into addOnGroups before sending.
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
                        createdAt: true,
                        updatedAt: true,
                        addOns: ADD_ON_LINKS_QUERY,
                      },
                    },
                  },
                },

                // Child categories
                subcategories: {
                  where: categoryFilter(isDashboard),
                  orderBy: {
                    order: "asc",
                  },

                  select: {
                    id: true,
                    locationId: true,
                    parentId: true,
                    name: true,
                    description: true,
                    order: true,
                    createdAt: true,
                    updatedAt: true,

                    ...(isDashboard
                      ? { isVisible: true, syncGroupId: true, isSynced: true }
                      : {}),

                    // Items belonging to this subcategory
                    items: {
                      where: itemFilter(isDashboard),
                      orderBy: {
                        order: "asc",
                      },

                      select: {
                        id: true,
                        locationId: true,
                        categoryId: true,
                        ...(isDashboard ? { isVisible: true } : {}),
                        name: true,
                        description: true,
                        containsList: true,
                        calories: true,
                        price: true,
                        order: true,
                        isAvailable: true,
                        slug: true,
                        imageKey: true,
                        createdAt: true,
                        updatedAt: true,
                        // Resolved into addOnGroups before sending.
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
                            createdAt: true,
                            updatedAt: true,
                            addOns: ADD_ON_LINKS_QUERY,
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          "category",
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
    console.error("Failed to fetch category:", error);

    return NextResponse.json(
      { error: "Failed to fetch category" },
      { status: 500 },
    );
  }
}
