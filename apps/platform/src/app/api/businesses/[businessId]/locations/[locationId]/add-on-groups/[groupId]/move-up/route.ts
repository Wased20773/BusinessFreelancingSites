import {
  checkLocationAccess,
  MANAGE_LEVELS,
  moveAddOnRecord,
} from "@/lib/addOns/addOnRoutes";
import { NextResponse } from "next/server";
import { clearsCache } from "@/lib/redis/clearsCache";

// PATCH /api/businesses/[businessId]/locations/[locationId]/add-on-groups/[groupId]/move-up
export const PATCH = clearsCache("menu", handlePatch);

async function handlePatch(
  request: Request,
  {
    params,
  }: {
    params: Promise<{ businessId: string; locationId: string; groupId: string }>;
  },
): Promise<NextResponse> {
  try {
    const { businessId, locationId, groupId } = await params;
    const accessError = await checkLocationAccess(
      request,
      businessId,
      locationId,
      MANAGE_LEVELS,
    );

    if (accessError) return accessError;

    return await moveAddOnRecord("group", groupId, locationId, "up");
  } catch (error) {
    console.error("Failed to move add-on group up:", error);

    return NextResponse.json(
      { error: "Failed to move add-on group up" },
      { status: 500 },
    );
  }
}
