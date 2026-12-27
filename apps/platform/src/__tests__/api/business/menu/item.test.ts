/**
 * @jest-environment node
 */

import { AccessLevel } from "@business-freelancer/database";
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
import { authenticateBusinessReadAccess } from "@/lib/auth/authenticateBusinessReadAccess";
import { getObjectUrl } from "@/lib/s3/get-url";

import { GET } from "@/app/api/business/menu/items/[itemId]/route";

jest.mock("@/lib/prisma", () => ({
  prisma: mockPrisma,
}));

// A plain function (not jest.fn) so jest.resetAllMocks() does not clear it.
// Keeps rateLimiterRead's plan lookup off the business.findUnique mock.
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

const mockedAuthenticateBusinessReadAccess = jest.mocked(
  authenticateBusinessReadAccess,
);
const mockedGetObjectUrl = jest.mocked(getObjectUrl);

const ITEM_ID = "item-123";

type ItemQuery = {
  where: Record<string, unknown>;
  select: Record<string, unknown> & {
    options: { select: Record<string, unknown> };
  };
};

function lastItemQuery(): ItemQuery {
  const calls = mockPrisma.item.findFirst.mock.calls;
  return calls[calls.length - 1][0];
}

function getItem(itemId = ITEM_ID) {
  return GET(
    createPublicRequest(`/api/business/menu/items/${itemId}`),
    createRouteContext({ itemId }),
  );
}

// What prisma.item.findFirst returns, including the dashboard-only fields
// (the route decides which of them reach the response).
function itemRow(overrides: Record<string, unknown> = {}) {
  return {
    id: ITEM_ID,
    locationId: LOCATION_ID,
    categoryId: "category-123",
    name: "Latte",
    description: "Espresso with steamed milk",
    containsList: ["milk"],
    calories: 190,
    price: "0",
    order: 1,
    isVisible: true,
    isAvailable: true,
    slug: "latte",
    imageKey: "items/latte.webp",
    originalImageKey: "items/latte-original.webp",
    syncGroupId: "sync-123",
    isSynced: true,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-02T00:00:00.000Z",
    addOnsVaryByOption: false,
    addOns: [],
    options: [
      {
        id: "option-small",
        itemId: ITEM_ID,
        name: "Small",
        price: "4.50",
        order: 1,
        isAvailable: true,
        syncGroupId: "sync-small",
        isSynced: true,
        createdAt: "2026-01-01T00:00:00.000Z",
        updatedAt: "2026-01-02T00:00:00.000Z",
        addOns: [],
      },
    ],
    ...overrides,
  };
}

beforeEach(() => {
  jest.resetAllMocks();
  resetPrismaMock();

  mockedGetObjectUrl.mockImplementation(
    async (key: string) => `https://signed.example/${key}`,
  );
});

describe("GET /api/business/menu/items/[itemId]", () => {
  it("returns 400 when the item id is missing", async () => {
    const response = await getItem("");

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "Missing item id" });
    expect(mockedAuthenticateBusinessReadAccess).not.toHaveBeenCalled();
    expect(mockPrisma.item.findFirst).not.toHaveBeenCalled();
  });

  it("allows every access level to read the item", async () => {
    mockSessionReadAccess();
    mockPrisma.item.findFirst.mockResolvedValue(itemRow());

    await getItem();

    expect(mockedAuthenticateBusinessReadAccess).toHaveBeenCalledWith(
      expect.any(Request),
      [
        AccessLevel.developer,
        AccessLevel.owner,
        AccessLevel.admin,
        AccessLevel.staff,
      ],
    );
  });

  it("returns the authentication error response", async () => {
    mockFailedReadAccess();

    const response = await getItem();

    expect(response.status).toBe(401);
    expect(mockPrisma.item.findFirst).not.toHaveBeenCalled();
  });

  it("returns 429 when an API key is rate limited", async () => {
    mockRateLimitedApiKey();

    const response = await getItem();

    expect(response.status).toBe(429);
    expect(await response.json()).toEqual({
      error: "Too many requests.",
      retryAfterMs: 1000,
    });
    expect(mockPrisma.item.findFirst).not.toHaveBeenCalled();
  });

  it("only looks for the item in the authenticated location", async () => {
    mockSessionReadAccess();
    mockPrisma.item.findFirst.mockResolvedValue(itemRow());

    await getItem();

    expect(lastItemQuery().where).toEqual({
      id: ITEM_ID,
      locationId: LOCATION_ID,
      location: { businessId: BUSINESS_ID },
      category: {},
    });
  });

  it("leaves out hidden items, and items in inactive locations or hidden categories, for an API key", async () => {
    mockApiKeyReadAccess();
    mockPrisma.item.findFirst.mockResolvedValue(itemRow());

    await getItem();

    expect(lastItemQuery().where).toEqual({
      id: ITEM_ID,
      locationId: LOCATION_ID,
      isVisible: true,
      location: { businessId: BUSINESS_ID, isActive: true },
      category: {
        isVisible: true,
        OR: [{ parentId: null }, { parent: { isVisible: true } }],
      },
    });
  });

  it("returns 404 when the item is not found for the authenticated location", async () => {
    mockApiKeyReadAccess();
    mockPrisma.item.findFirst.mockResolvedValue(null);

    const response = await getItem();

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({
      error: "Item not found for this location",
    });
    expect(mockedGetObjectUrl).not.toHaveBeenCalled();
  });

  it("returns a generic 500 without leaking the internal error", async () => {
    mockApiKeyReadAccess();
    mockPrisma.item.findFirst.mockRejectedValue(
      new Error("secret connection string"),
    );

    const response = await getItem();

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ error: "Failed to fetch item" });
  });

  describe("API key requests (client websites)", () => {
    it("returns the item with its options and a viewable image URL", async () => {
      mockApiKeyReadAccess();
      mockPrisma.item.findFirst.mockResolvedValue(itemRow());

      const response = await getItem();
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body).toEqual(
        expect.objectContaining({
          id: ITEM_ID,
          name: "Latte",
          // It has options, so its own price is hidden.
          price: null,
          imageKey: "https://signed.example/items/latte.webp",
          addOnGroups: [],
          options: [
            expect.objectContaining({
              id: "option-small",
              name: "Small",
              price: "4.50",
              addOnGroups: [],
            }),
          ],
        }),
      );
    });

    it("does not ask for or return dashboard-only fields", async () => {
      mockApiKeyReadAccess();
      // Even if the database row had them, the response must not.
      mockPrisma.item.findFirst.mockResolvedValue(itemRow());

      const response = await getItem();
      const body = await response.json();

      const query = lastItemQuery();
      expect(query.select).not.toHaveProperty("isVisible");
      expect(query.select).not.toHaveProperty("syncGroupId");
      expect(query.select).not.toHaveProperty("isSynced");
      expect(query.select.options.select).not.toHaveProperty("syncGroupId");
      expect(query.select.options.select).not.toHaveProperty("isSynced");

      // The original (uncropped) image is never signed for client websites.
      expect(body).not.toHaveProperty("originalImageKey");
      expect(mockedGetObjectUrl).toHaveBeenCalledTimes(1);
      expect(mockedGetObjectUrl).toHaveBeenCalledWith("items/latte.webp");

      // Saved add-on links are only for the dashboard's item form.
      expect(body).not.toHaveProperty("addOns");
      expect(body).not.toHaveProperty("addOnsVaryByOption");
      expect(body.options[0]).not.toHaveProperty("addOns");
    });
  });

  describe("dashboard session requests", () => {
    it("asks for isVisible and the sync fields on the item and its options", async () => {
      mockSessionReadAccess();
      mockPrisma.item.findFirst.mockResolvedValue(itemRow());

      await getItem();

      const query = lastItemQuery();
      expect(query.select).toEqual(
        expect.objectContaining({
          isVisible: true,
          syncGroupId: true,
          isSynced: true,
        }),
      );
      expect(query.select.options.select).toEqual(
        expect.objectContaining({ syncGroupId: true, isSynced: true }),
      );
    });

    it("returns the original image URL and the saved add-on links", async () => {
      mockSessionReadAccess();
      mockPrisma.item.findFirst.mockResolvedValue(itemRow());

      const response = await getItem();
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body).toEqual(
        expect.objectContaining({
          imageKey: "https://signed.example/items/latte.webp",
          originalImageKey:
            "https://signed.example/items/latte-original.webp",
          price: "0",
          syncGroupId: "sync-123",
          isSynced: true,
          addOnsVaryByOption: false,
          addOns: [],
        }),
      );
      expect(body.options[0]).toEqual(
        expect.objectContaining({ addOns: [], addOnGroups: [] }),
      );
    });
  });

  it("returns null image URLs when the item has no image", async () => {
    mockSessionReadAccess();
    mockPrisma.item.findFirst.mockResolvedValue(
      itemRow({ imageKey: null, originalImageKey: null }),
    );

    const response = await getItem();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.imageKey).toBeNull();
    expect(body.originalImageKey).toBeNull();
    expect(mockedGetObjectUrl).not.toHaveBeenCalled();
  });
});
