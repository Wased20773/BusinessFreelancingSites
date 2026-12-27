/**
 * @jest-environment node
 */

import { BUSINESS_ID, LOCATION_ID } from "@/__tests__/helpers/ids";
import {
  createPublicRequest,
  mockApiKeyReadAccess,
  mockFailedReadAccess,
  mockRateLimitedApiKey,
  mockSessionReadAccess,
} from "@/__tests__/helpers/publicAuth";
import { createRouteContext } from "@/__tests__/helpers/route";
import { mockPrisma, resetPrismaMock } from "@/__tests__/mocks/prisma";
import { readFromCache } from "@/lib/redis/cache";

import { GET as GET_BUSINESS } from "@/app/api/business/route";
import { GET as GET_LOCATIONS } from "@/app/api/business/locations/route";
import { GET as GET_SCHEDULE } from "@/app/api/business/locations/schedule/route";
import { GET as GET_CONTACTS } from "@/app/api/business/contacts/route";
import { GET as GET_SOCIALS } from "@/app/api/business/socials/route";
import { GET as GET_CATEGORIES } from "@/app/api/business/categories/route";
import { GET as GET_CATEGORY } from "@/app/api/business/categories/[categoryId]/route";
import { GET as GET_MENU } from "@/app/api/business/menu/route";
import { GET as GET_ADD_ON_GROUPS } from "@/app/api/business/add-on-groups/route";
import { GET as GET_ITEM } from "@/app/api/business/menu/items/[itemId]/route";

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

jest.mock("@/lib/redis/cache", () => ({
  readFromCache: jest.fn(),
  saveToCache: jest.fn(),
}));

const mockRead = jest.mocked(readFromCache);
const request = (path: string) => createPublicRequest(path);

const ROUTES = [
  { path: "/api/business", area: "business", get: GET_BUSINESS },
  { path: "/api/business/locations", area: "locations", get: GET_LOCATIONS },
  {
    path: "/api/business/locations/schedule",
    area: "schedule",
    get: GET_SCHEDULE,
  },
  { path: "/api/business/contacts", area: "contacts", get: GET_CONTACTS },
  { path: "/api/business/socials", area: "socials", get: GET_SOCIALS },
  { path: "/api/business/menu", area: "menu", get: GET_MENU },
  { path: "/api/business/categories", area: "menu", get: GET_CATEGORIES },
  {
    path: "/api/business/add-on-groups",
    area: "menu",
    get: GET_ADD_ON_GROUPS,
  },
  {
    path: "/api/business/categories/c1",
    area: "menu",
    get: (req: Request) =>
      GET_CATEGORY(req, createRouteContext({ categoryId: "c1" })),
  },
  {
    path: "/api/business/menu/items/i1",
    area: "menu",
    get: (req: Request) => GET_ITEM(req, createRouteContext({ itemId: "i1" })),
  },
];

function expectNoQueries() {
  expect(mockPrisma.business.findUnique).not.toHaveBeenCalled();
  expect(mockPrisma.location.findMany).not.toHaveBeenCalled();
  expect(mockPrisma.location.findFirst).not.toHaveBeenCalled();
  expect(mockPrisma.item.findFirst).not.toHaveBeenCalled();
}

beforeEach(() => {
  jest.resetAllMocks();
  resetPrismaMock();
  mockRead.mockResolvedValue({ value: { cached: true }, version: "v1" });
});

describe.each(ROUTES)("GET $path", ({ path, area, get }) => {
  const group = {
    businessId: BUSINESS_ID,
    area,
    ...(area === "business" || area === "locations"
      ? {}
      : { locationId: LOCATION_ID }),
  };

  it("answers an API key from the public copy, without the database", async () => {
    mockApiKeyReadAccess();

    const response = await get(request(path));

    await expect(response.json()).resolves.toEqual({ cached: true });
    expect(mockRead).toHaveBeenCalledWith({ ...group, copy: "public" }, path);
    expectNoQueries();
  });

  it("answers the dashboard from its own copy", async () => {
    mockSessionReadAccess();

    await get(request(path));

    expect(mockRead).toHaveBeenCalledWith(
      { ...group, copy: "dashboard" },
      path,
    );
  });

  it("checks the sign-in and the rate limit before the cache", async () => {
    mockFailedReadAccess();
    expect((await get(request(path))).status).toBe(401);

    mockRateLimitedApiKey();
    expect((await get(request(path))).status).toBe(429);

    expect(mockRead).not.toHaveBeenCalled();
  });
});
