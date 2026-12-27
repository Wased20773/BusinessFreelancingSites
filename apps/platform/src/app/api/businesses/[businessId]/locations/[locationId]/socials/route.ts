import { authenticateBusinessAccess } from "@/lib/auth/authenticateBusinessAccess";
import { prisma } from "@/lib/prisma";
import { AccessLevel } from "@business-freelancer/database";
import { NextResponse } from "next/server";
import {
  createSyncedResource,
  isUniqueConstraintError,
  socialDataFromBody,
  validateBusinessLocationParams,
  verifyLocationInBusiness,
} from "@/app/api/route_helper";
import { clearsCache } from "@/lib/redis/clearsCache";

// POST /api/businesses/[businessId]/locations/[locationId]/socials
export const POST = clearsCache("socials", handlePost);

async function handlePost(
  request: Request,
  { params }: { params: Promise<{ businessId: string; locationId: string }> },
): Promise<NextResponse> {
  try {
    const { businessId, locationId } = await params;
    const paramsError = validateBusinessLocationParams(businessId, locationId);

    if (paramsError) return paramsError;

    const authResult = await authenticateBusinessAccess(request, businessId, [
      AccessLevel.owner,
      AccessLevel.admin,
    ]);

    if (authResult instanceof NextResponse) return authResult;

    const locationError = await verifyLocationInBusiness(
      businessId,
      locationId,
    );

    if (locationError) return locationError;

    const body = await request.json();
    const data = socialDataFromBody(body);

    if (data instanceof NextResponse) return data;

    return await createSyncedResource({
      body,
      model: prisma.social,
      resourceName: "social",
      businessId,
      locationId,
      data,
      select: {
        id: true,
        locationId: true,
        domain: true,
        profileName: true,
        url: true,
        icon: true,
        isSynced: true,
        syncGroupId: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return NextResponse.json(
        { error: "This social profile already exists in this location" },
        { status: 409 },
      );
    }

    console.error("Failed to create social:", error);

    return NextResponse.json(
      { error: "Failed to create social" },
      { status: 500 },
    );
  }
}
