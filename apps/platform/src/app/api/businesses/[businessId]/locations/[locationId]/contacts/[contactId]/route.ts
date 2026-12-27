import {
  deleteSyncedResource,
  updateSyncedResource,
  validateBusinessLocationParams,
  verifyLocationInBusiness,
} from "@/app/api/route_helper";
import { authenticateBusinessAccess } from "@/lib/auth/authenticateBusinessAccess";
import { prisma } from "@/lib/prisma";
import { AccessLevel } from "@business-freelancer/database";
import { NextResponse } from "next/server";
import { clearsCache } from "@/lib/redis/clearsCache";

// PATCH /api/businesses/[businessId]/locations/[locationId]/contacts/[contactId]
export const PATCH = clearsCache("contacts", handlePatch);

async function handlePatch(
  request: Request,
  {
    params,
  }: {
    params: Promise<{
      businessId: string;
      locationId: string;
      contactId: string;
    }>;
  },
): Promise<NextResponse> {
  try {
    const { businessId, locationId, contactId } = await params;
    const paramsError = validateBusinessLocationParams(businessId, locationId);

    if (paramsError) return paramsError;

    if (!contactId) {
      return NextResponse.json({ error: "Missing contactId" }, { status: 400 });
    }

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

    if (!body.phoneNumber && !body.email) {
      return NextResponse.json(
        { error: "A contact must include either a phone number or an email" },
        { status: 400 },
      );
    }

    return await updateSyncedResource({
      body,
      model: prisma.contact,
      resourceName: "contact",
      businessId,
      id: contactId,
      locationId,
      data: {
        phoneNumber: body.phoneNumber,
        email: body.email,
        isPersonal: body.isPersonal,
      },
      select: {
        id: true,
        locationId: true,
        phoneNumber: true,
        email: true,
        isPersonal: true,
        syncGroupId: true,
        isSynced: true,
        updatedAt: true,
      },
    });
  } catch (error) {
    console.error("Failed to update contact:", error);

    return NextResponse.json(
      { error: "Failed to update contact" },
      { status: 500 },
    );
  }
}

// DELETE /api/businesses/[businessId]/locations/[locationId]/contacts/[contactId]
export const DELETE = clearsCache("contacts", handleDelete);

async function handleDelete(
  request: Request,
  {
    params,
  }: {
    params: Promise<{
      businessId: string;
      locationId: string;
      contactId: string;
    }>;
  },
): Promise<NextResponse> {
  try {
    const { businessId, locationId, contactId } = await params;
    const paramsError = validateBusinessLocationParams(businessId, locationId);

    if (paramsError) return paramsError;

    if (!contactId) {
      return NextResponse.json({ error: "Missing contactId" }, { status: 400 });
    }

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

    return await deleteSyncedResource({
      body,
      model: prisma.contact,
      resourceName: "contact",
      businessId,
      id: contactId,
      locationId,
    });
  } catch (error) {
    console.error("Failed to delete contact:", error);

    return NextResponse.json(
      { error: "Failed to delete contact" },
      { status: 500 },
    );
  }
}
