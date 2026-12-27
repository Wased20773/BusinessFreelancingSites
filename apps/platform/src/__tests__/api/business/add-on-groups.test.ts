/**
 * @jest-environment node
 */

import { BUSINESS_ID, LOCATION_ID } from "@/__tests__/helpers/ids";
import {
  createPublicRequest,
  mockApiKeyReadAccess,
  mockFailedReadAccess,
  mockRateLimitedApiKey,
} from "@/__tests__/helpers/publicAuth";
import { mockPrisma, resetPrismaMock } from "@/__tests__/mocks/prisma";
import { GET } from "@/app/api/business/add-on-groups/route";

jest.mock("@/lib/prisma", () => ({ prisma: mockPrisma }));

jest.mock("@/lib/billing/getBusinessPlan", () => ({
  getBusinessPlan: async () => ({
    planKey: "free",
    limits: jest.requireActual("@/lib/billing/plans").PLANS.free.limits,
    locationSlots: 1,
  }),
}));

jest.mock("@/lib/auth/authenticateBusinessReadAccess", () => ({
  authenticateBusinessReadAccess: jest.fn(),
}));

const getGroups = () => GET(createPublicRequest("/api/business/add-on-groups"));

beforeEach(() => {
  jest.resetAllMocks();
  resetPrismaMock();
});

describe("GET /api/business/add-on-groups", () => {
  it("returns the groups with their add-ons", async () => {
    mockApiKeyReadAccess();
    const data = {
      addOnGroups: [
        {
          id: "meats",
          name: "Meats",
          order: 1,
          addOns: [{ id: "pepperoni", price: "1.5", isAvailable: false }],
        },
      ],
    };
    mockPrisma.location.findFirst.mockResolvedValue(data);

    const response = await getGroups();

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual(data);
  });

  it("leaves out hidden groups and add-ons, and groups with nothing to show", async () => {
    mockApiKeyReadAccess();
    mockPrisma.location.findFirst.mockResolvedValue({ addOnGroups: [] });

    await getGroups();

    const query = mockPrisma.location.findFirst.mock.calls[0][0];
    expect(query.where).toEqual({
      id: LOCATION_ID,
      businessId: BUSINESS_ID,
      isActive: true,
    });
    expect(query.select.addOnGroups.where).toEqual({
      isVisible: true,
      addOns: { some: { isVisible: true } },
    });
    expect(query.select.addOnGroups.select.addOns.where).toEqual({
      isVisible: true,
    });
  });

  it("returns 404 for a location that isn't the business's, or is inactive", async () => {
    mockApiKeyReadAccess();
    mockPrisma.location.findFirst.mockResolvedValue(null);

    expect((await getGroups()).status).toBe(404);
  });

  it("checks the sign-in and the rate limit first", async () => {
    mockFailedReadAccess();
    expect((await getGroups()).status).toBe(401);

    mockRateLimitedApiKey();
    expect((await getGroups()).status).toBe(429);

    expect(mockPrisma.location.findFirst).not.toHaveBeenCalled();
  });

  it("returns 500 when the query fails", async () => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    mockApiKeyReadAccess();
    mockPrisma.location.findFirst.mockRejectedValue(new Error("down"));

    expect((await getGroups()).status).toBe(500);
  });
});
