import { NextResponse } from "next/server";
import { getLocationResponse, rateLimiterRead } from "../../route_helper";
import { authenticateBusinessReadAccess } from "@/lib/auth/authenticateBusinessReadAccess";
import { AccessLevel } from "@business-freelancer/database";
import { getObjectUrl } from "@/lib/s3/get-url";
import { socialsQuery } from "@/lib/businessData/selects";
import { cachedResponse } from "@/lib/redis/cachedResponse";

type SocialResponse = {
  id: string;
  domain: string;
  profileName: string;
  url: string;
  icon: string;
  createdAt: string;
  updatedAt: string;
};

// GET /api/business/socials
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
        area: "socials",
        copy: isDashboard ? "dashboard" : "public",
      },
      "/api/business/socials",
      async () => {
        const response = await getLocationResponse(
          authentication.businessId,
          authentication.locationId,
          {
            socials: socialsQuery(isDashboard),
          },
          "social",
          { isDashboard },
        );

        if (!response.ok) return response;

        const data = (await response.json()) as {
          socials: SocialResponse[];
        };

        const socials = await Promise.all(
          data.socials.map(async (social) => ({
            ...social,
            icon: await getObjectUrl(social.icon),
          })),
        );

        return NextResponse.json({
          ...data,
          socials,
        });
      },
    );
  } catch (error) {
    console.error("Failed to fetch business socials:", error);

    return NextResponse.json(
      { error: "Failed to fetch business socials" },
      { status: 500 },
    );
  }
}
