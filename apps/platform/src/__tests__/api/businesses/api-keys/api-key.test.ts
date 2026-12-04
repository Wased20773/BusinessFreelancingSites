/**
 * @jest-environment node
 */

import {
  BUSINESS_ID,
  mockFailedAuthentication,
  mockSuccessfulAuthentication,
} from "@/__tests__/helpers/auth";
import { createJsonRequest } from "@/__tests__/helpers/request";
import { createRouteContext } from "@/__tests__/helpers/route";
import { mockPrisma, resetPrismaMock } from "@/__tests__/mocks/prisma";
import { mockBusinessPlan } from "@/__tests__/helpers/billing";
import { getBusinessPlan } from "@/lib/billing/getBusinessPlan";
import { PLANS } from "@/lib/billing/plans";

import {
  PATCH,
  DELETE,
} from "@/app/api/businesses/[businessId]/api-keys/[apiKeyId]/route";

jest.mock("@/lib/prisma", () => ({
  prisma: mockPrisma,
}));

jest.mock("@/lib/auth/authenticateBusinessAccess", () => ({
  authenticateBusinessAccess: jest.fn(),
}));

jest.mock("@/lib/billing/getBusinessPlan", () => ({
  ...jest.requireActual("@/lib/billing/getBusinessPlan"),
  getBusinessPlan: jest.fn(),
}));

const mockedGetBusinessPlan = jest.mocked(getBusinessPlan);

const URL = `http://localhost/api/businesses/${BUSINESS_ID}/api-keys/api-key-123`;

const context = createRouteContext({
  businessId: BUSINESS_ID,
  apiKeyId: "api-key-123",
});

const ownershipLookup = {
  where: { id: "api-key-123", businessId: BUSINESS_ID },
  select: { id: true },
};

// PATCH also reads the current origins for the plan's origin limit.
const patchOwnershipLookup = {
  where: { id: "api-key-123", businessId: BUSINESS_ID },
  select: { id: true, allowedOrigins: true },
};

const existingKey = { id: "api-key-123", allowedOrigins: [] as string[] };

function origins(count: number) {
  return Array.from(
    { length: count },
    (_, index) => `https://site${index}.example.com`,
  );
}

describe("/api/businesses/[businessId]/api-keys/[apiKeyId]", () => {
  beforeEach(() => {
    jest.resetAllMocks();
    resetPrismaMock();
  });

  describe("PATCH", () => {
    beforeEach(() => {
      mockBusinessPlan("free");
    });

    function patchApiKey(body: unknown, routeContext = context) {
      return PATCH(
        createJsonRequest({ url: URL, method: "PATCH", body }),
        routeContext,
      );
    }

    it("returns 400 when apiKeyId is missing", async () => {
      const response = await patchApiKey(
        { isActive: false },
        createRouteContext({ businessId: BUSINESS_ID, apiKeyId: "" }),
      );

      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({ error: "Missing apiKeyId" });
    });

    it("returns the authentication error response", async () => {
      mockFailedAuthentication();

      const response = await patchApiKey({ isActive: false });

      expect(response.status).toBe(401);
      expect(mockPrisma.businessApiKey.update).not.toHaveBeenCalled();
    });

    it.each([
      [{ name: "  " }, "API key name must be a non-empty string"],
      [{ isActive: "false" }, "isActive must be a boolean"],
      [{}, "Provide a name, isActive, or allowedOrigins value to update"],
      [
        { allowedOrigins: "https://example.com" },
        "allowedOrigins must be an array of origins",
      ],
      [{ allowedOrigins: [42] }, "allowedOrigins must only contain strings"],
    ])("returns 400 for %p", async (body, error) => {
      mockSuccessfulAuthentication();

      const response = await patchApiKey(body);

      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({ error });

      expect(mockPrisma.businessApiKey.findFirst).not.toHaveBeenCalled();
    });

    it("returns 404 when the API key does not belong to the business", async () => {
      mockSuccessfulAuthentication();
      mockPrisma.businessApiKey.findFirst.mockResolvedValue(null);

      const response = await patchApiKey({ isActive: false });

      expect(response.status).toBe(404);
      expect(await response.json()).toEqual({ error: "API key not found" });

      expect(mockPrisma.businessApiKey.findFirst).toHaveBeenCalledWith(
        patchOwnershipLookup,
      );
      expect(mockPrisma.businessApiKey.update).not.toHaveBeenCalled();
    });

    it("does not look up the plan when origins are not changed", async () => {
      mockSuccessfulAuthentication();
      mockPrisma.businessApiKey.findFirst.mockResolvedValue(existingKey);
      mockPrisma.businessApiKey.update.mockResolvedValue({ id: "api-key-123" });

      const response = await patchApiKey({ isActive: false });

      expect(response.status).toBe(200);
      expect(mockedGetBusinessPlan).not.toHaveBeenCalled();
    });

    it("returns 403 PLAN_LIMIT when saving more origins than the plan allows", async () => {
      mockSuccessfulAuthentication();
      mockPrisma.businessApiKey.findFirst.mockResolvedValue(existingKey);

      const response = await patchApiKey({
        allowedOrigins: origins(PLANS.free.limits.maxOriginsPerKey + 1),
      });

      expect(response.status).toBe(403);
      expect(await response.json()).toEqual({
        error: `This business's plan allows ${PLANS.free.limits.maxOriginsPerKey} allowed origins per API key. Remove origins to get under the limit before adding new ones.`,
        code: "PLAN_LIMIT",
      });
      expect(mockPrisma.businessApiKey.update).not.toHaveBeenCalled();
    });

    it("lets a key over the limit (after a lapse) remove origins", async () => {
      const current = origins(PLANS.free.limits.maxOriginsPerKey + 3);

      mockSuccessfulAuthentication();
      mockPrisma.businessApiKey.findFirst.mockResolvedValue({
        id: "api-key-123",
        allowedOrigins: current,
      });
      mockPrisma.businessApiKey.update.mockResolvedValue({ id: "api-key-123" });

      // Still over the limit, but only removing.
      const response = await patchApiKey({ allowedOrigins: current.slice(1) });

      expect(response.status).toBe(200);
      expect(mockPrisma.businessApiKey.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: { allowedOrigins: current.slice(1) },
        }),
      );
    });

    it("blocks a key over the limit from swapping in a new origin", async () => {
      const current = origins(PLANS.free.limits.maxOriginsPerKey + 1);

      mockSuccessfulAuthentication();
      mockPrisma.businessApiKey.findFirst.mockResolvedValue({
        id: "api-key-123",
        allowedOrigins: current,
      });

      // Same count, but one origin is new.
      const response = await patchApiKey({
        allowedOrigins: [...current.slice(1), "https://new.example.com"],
      });

      expect(response.status).toBe(403);
      expect(mockPrisma.businessApiKey.update).not.toHaveBeenCalled();
    });

    it("uses the paid tier's higher origin limit", async () => {
      mockSuccessfulAuthentication();
      mockBusinessPlan("growingBusiness");
      mockPrisma.businessApiKey.findFirst.mockResolvedValue(existingKey);
      mockPrisma.businessApiKey.update.mockResolvedValue({ id: "api-key-123" });

      const response = await patchApiKey({
        allowedOrigins: origins(PLANS.growingBusiness.limits.maxOriginsPerKey),
      });

      expect(response.status).toBe(200);
    });

    it("renames and deactivates the API key", async () => {
      const updatedKey = {
        id: "api-key-123",
        name: "Staging Website",
        keyPrefix: "bp_abc1234",
        isActive: false,
      };

      mockSuccessfulAuthentication();
      mockPrisma.businessApiKey.findFirst.mockResolvedValue(existingKey);
      mockPrisma.businessApiKey.update.mockResolvedValue(updatedKey);

      const response = await patchApiKey({
        name: " Staging Website ",
        isActive: false,
      });

      expect(response.status).toBe(200);
      expect(await response.json()).toEqual(updatedKey);

      expect(mockPrisma.businessApiKey.update).toHaveBeenCalledWith({
        where: { id: "api-key-123" },
        data: { name: "Staging Website", isActive: false },
        select: {
          id: true,
          name: true,
          keyPrefix: true,
          isActive: true,
          allowedOrigins: true,
          createdAt: true,
          updatedAt: true,
        },
      });
    });

    it("normalizes and saves allowed origins", async () => {
      mockSuccessfulAuthentication();
      mockPrisma.businessApiKey.findFirst.mockResolvedValue(existingKey);
      mockPrisma.businessApiKey.update.mockResolvedValue({ id: "api-key-123" });

      const response = await patchApiKey({
        allowedOrigins: [
          " https://Example.com/ ",
          "https://example.com",
          "https://*.example.com",
          "",
        ],
      });

      expect(response.status).toBe(200);
      expect(mockPrisma.businessApiKey.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: {
            allowedOrigins: ["https://example.com", "https://*.example.com"],
          },
        }),
      );
    });

    it("clears allowed origins with an empty array", async () => {
      mockSuccessfulAuthentication();
      mockPrisma.businessApiKey.findFirst.mockResolvedValue(existingKey);
      mockPrisma.businessApiKey.update.mockResolvedValue({ id: "api-key-123" });

      const response = await patchApiKey({ allowedOrigins: [] });

      expect(response.status).toBe(200);
      expect(mockPrisma.businessApiKey.update).toHaveBeenCalledWith(
        expect.objectContaining({ data: { allowedOrigins: [] } }),
      );
    });

    it("returns 400 for an invalid allowed origin", async () => {
      mockSuccessfulAuthentication();

      const response = await patchApiKey({
        allowedOrigins: ["http://example.com"],
      });

      expect(response.status).toBe(400);
      expect(mockPrisma.businessApiKey.update).not.toHaveBeenCalled();
    });

    it("returns 500 when updating the API key fails", async () => {
      mockSuccessfulAuthentication();
      mockPrisma.businessApiKey.findFirst.mockResolvedValue(existingKey);
      mockPrisma.businessApiKey.update.mockRejectedValue(
        new Error("Database update failed"),
      );

      const response = await patchApiKey({ isActive: false });

      expect(response.status).toBe(500);
      expect(await response.json()).toEqual({
        error: "Failed to update business API key",
      });
    });
  });

  describe("DELETE", () => {
    function deleteApiKey() {
      return DELETE(createJsonRequest({ url: URL, method: "DELETE" }), context);
    }

    it("returns the authentication error response", async () => {
      mockFailedAuthentication();

      const response = await deleteApiKey();

      expect(response.status).toBe(401);
      expect(mockPrisma.businessApiKey.delete).not.toHaveBeenCalled();
    });

    it("returns 404 when the key does not belong to the business", async () => {
      mockSuccessfulAuthentication();
      mockPrisma.businessApiKey.findFirst.mockResolvedValue(null);

      const response = await deleteApiKey();

      expect(response.status).toBe(404);
      expect(await response.json()).toEqual({ error: "API key not found" });

      expect(mockPrisma.businessApiKey.findFirst).toHaveBeenCalledWith(
        ownershipLookup,
      );
      expect(mockPrisma.businessApiKey.delete).not.toHaveBeenCalled();
    });

    it("deletes an API key belonging to the business", async () => {
      mockSuccessfulAuthentication();
      mockPrisma.businessApiKey.findFirst.mockResolvedValue(existingKey);

      const response = await deleteApiKey();

      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({
        message: "API key deleted successfully",
      });

      expect(mockPrisma.businessApiKey.delete).toHaveBeenCalledWith({
        where: { id: "api-key-123" },
      });
    });

    it("returns 500 when deleting the API key fails", async () => {
      mockSuccessfulAuthentication();
      mockPrisma.businessApiKey.findFirst.mockResolvedValue(existingKey);
      mockPrisma.businessApiKey.delete.mockRejectedValue(
        new Error("Database delete failed"),
      );

      const response = await deleteApiKey();

      expect(response.status).toBe(500);
      expect(await response.json()).toEqual({
        error: "Failed to delete business API key",
      });
    });
  });
});
