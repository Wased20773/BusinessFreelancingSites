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
import { authenticateBusinessAccess } from "@/lib/auth/authenticateBusinessAccess";
import { PLANS } from "@/lib/billing/plans";
import { consumeToken } from "@/lib/redis/tokenBucket";
import { deliver } from "@/lib/webhooks/sendWebhooks";
import { getWebhookSecret } from "@/lib/webhooks/signing";

import { GET, POST } from "@/app/api/businesses/[businessId]/webhooks/route";
import {
  DELETE,
  PATCH,
} from "@/app/api/businesses/[businessId]/webhooks/[webhookId]/route";
import { POST as REPLACE_SECRET } from "@/app/api/businesses/[businessId]/webhooks/[webhookId]/secret/route";
import { POST as SEND_TEST } from "@/app/api/businesses/[businessId]/webhooks/[webhookId]/test/route";

jest.mock("@/lib/prisma", () => ({ prisma: mockPrisma }));
jest.mock("@/lib/auth/authenticateBusinessAccess", () => ({
  authenticateBusinessAccess: jest.fn(),
}));
jest.mock("@/lib/billing/getBusinessPlan", () => ({
  ...jest.requireActual("@/lib/billing/getBusinessPlan"),
  getBusinessPlan: jest.fn(),
}));
jest.mock("@/lib/webhooks/sendWebhooks", () => ({
  createMessage: jest.fn((type: string) => ({ type })),
  deliver: jest.fn(),
}));

const WEBHOOK_ID = "webhook-1";
const ADDRESS = "https://example.com/hook";
const API_URL = `http://localhost/api/businesses/${BUSINESS_ID}/webhooks`;
const existing = {
  id: WEBHOOK_ID,
  businessId: BUSINESS_ID,
  name: "Main website",
  url: ADDRESS,
  secretVersion: 1,
};

const listContext = createRouteContext({ businessId: BUSINESS_ID });
const context = createRouteContext({
  businessId: BUSINESS_ID,
  webhookId: WEBHOOK_ID,
});

const request = (method: "GET" | "POST" | "PATCH" | "DELETE", body?: unknown) =>
  createJsonRequest({ url: API_URL, method, body });

describe("webhook routes", () => {
  beforeEach(() => {
    jest.resetAllMocks();
    resetPrismaMock();
    process.env.WEBHOOK_SIGNING_KEY = "k".repeat(32);
    mockSuccessfulAuthentication(BUSINESS_ID, "user-1", "developer");
    mockBusinessPlan("free");
    mockPrisma.webhook.count.mockResolvedValue(0);
    mockPrisma.webhook.findFirst.mockResolvedValue(existing);
  });

  afterEach(() => {
    delete process.env.WEBHOOK_SIGNING_KEY;
  });

  const managed = [
    ["PATCH", () => PATCH(request("PATCH", { name: "New" }), context)],
    ["DELETE", () => DELETE(request("DELETE"), context)],
    ["replace secret", () => REPLACE_SECRET(request("POST"), context)],
    ["send test", () => SEND_TEST(request("POST"), context)],
  ] as const;

  it.each([
    ["create", () => POST(request("POST", {}), listContext)] as const,
    ...managed,
  ])("%s is for developers only", async (_name, call) => {
    mockFailedAuthentication(403, "Forbidden");

    expect((await call()).status).toBe(403);
    expect(authenticateBusinessAccess).toHaveBeenCalledWith(
      expect.anything(),
      BUSINESS_ID,
      ["developer"],
    );
    expect(mockPrisma.webhook.findFirst).not.toHaveBeenCalled();
  });

  it.each(managed)(
    "%s returns 404 for another business's webhook",
    async (_name, call) => {
      mockPrisma.webhook.findFirst.mockResolvedValue(null);

      expect((await call()).status).toBe(404);
      expect(mockPrisma.webhook.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: WEBHOOK_ID, businessId: BUSINESS_ID },
        }),
      );
      expect(mockPrisma.webhook.update).not.toHaveBeenCalled();
      expect(mockPrisma.webhook.delete).not.toHaveBeenCalled();
      expect(deliver).not.toHaveBeenCalled();
    },
  );

  it("lists webhooks without anything about the secret version", async () => {
    mockPrisma.webhook.findMany.mockResolvedValue([]);

    expect((await GET(request("GET"), listContext)).status).toBe(200);

    const [{ select, where }] = mockPrisma.webhook.findMany.mock.calls[0];
    expect(where).toEqual({ businessId: BUSINESS_ID });
    expect(select).not.toHaveProperty("secretVersion");
  });

  describe("create", () => {
    const create = (body: unknown) => POST(request("POST", body), listContext);

    it("returns the secret once", async () => {
      mockPrisma.webhook.create.mockResolvedValue(existing);

      const response = await create({ name: " Main website ", url: ADDRESS });
      const body = await response.json();

      expect(response.status).toBe(201);
      expect(body.secret).toBe(getWebhookSecret(WEBHOOK_ID, 1));
      expect(body.webhook).not.toHaveProperty("secretVersion");
      expect(mockPrisma.webhook.create.mock.calls[0][0].data).toEqual({
        businessId: BUSINESS_ID,
        name: "Main website",
        url: ADDRESS,
      });
    });

    it.each([
      { url: ADDRESS },
      { name: " ", url: ADDRESS },
      { name: "Site" },
      { name: "Site", url: "https://10.0.0.1" },
    ])("returns 400 for %j", async (body) => {
      expect((await create(body)).status).toBe(400);
      expect(mockPrisma.webhook.create).not.toHaveBeenCalled();
    });

    it("stops at the plan's limit", async () => {
      mockPrisma.webhook.count.mockResolvedValue(PLANS.free.limits.maxWebhooks);

      const response = await create({ name: "Site", url: ADDRESS });

      expect(response.status).toBe(403);
      expect((await response.json()).code).toBe("PLAN_LIMIT");
      expect(mockPrisma.webhook.create).not.toHaveBeenCalled();
    });

    it("creates nothing when the server has no signing key", async () => {
      const log = jest.spyOn(console, "error").mockImplementation(() => {});
      delete process.env.WEBHOOK_SIGNING_KEY;

      expect((await create({ name: "Site", url: ADDRESS })).status).toBe(503);
      expect(mockPrisma.webhook.create).not.toHaveBeenCalled();
      log.mockRestore();
    });
  });

  describe("edit", () => {
    const edit = (body: unknown) => PATCH(request("PATCH", body), context);

    it("clears the last result only when the address changes", async () => {
      mockPrisma.webhook.update.mockResolvedValue(existing);

      await edit({ url: ADDRESS, isActive: false });
      expect(mockPrisma.webhook.update.mock.calls[0][0].data).toEqual({
        url: ADDRESS,
        isActive: false,
      });

      await edit({ url: "https://example.com/new" });
      expect(mockPrisma.webhook.update.mock.calls[1][0].data).toEqual({
        url: "https://example.com/new",
        lastSentAt: null,
        lastStatus: null,
        lastError: null,
      });
    });

    it.each([
      {},
      { name: "" },
      { isActive: "yes" },
      { url: "http://example.com" },
    ])("returns 400 for %j", async (body) => {
      expect((await edit(body)).status).toBe(400);
      expect(mockPrisma.webhook.update).not.toHaveBeenCalled();
    });
  });

  it("deletes a webhook", async () => {
    expect((await DELETE(request("DELETE"), context)).status).toBe(200);
    expect(mockPrisma.webhook.delete).toHaveBeenCalledWith({
      where: { id: WEBHOOK_ID },
    });
  });

  it("replaces the secret with a new one", async () => {
    mockPrisma.webhook.update.mockResolvedValue({
      ...existing,
      secretVersion: 2,
    });

    const response = await REPLACE_SECRET(request("POST"), context);

    expect((await response.json()).secret).toBe(
      getWebhookSecret(WEBHOOK_ID, 2),
    );
    expect(mockPrisma.webhook.update.mock.calls[0][0].data).toEqual({
      secretVersion: { increment: 1 },
      secretReplacedAt: expect.any(Date),
    });
  });

  it("sends one test and returns the result", async () => {
    const result = { delivered: false, status: 500, error: null };
    jest.mocked(consumeToken).mockResolvedValue({
      allowed: true,
      remainingTokens: 9,
      retryAfterMs: 0,
    });
    jest.mocked(deliver).mockResolvedValue(result);

    const response = await SEND_TEST(request("POST"), context);

    expect(await response.json()).toEqual(result);
    expect(jest.mocked(deliver).mock.calls[0][2]).toEqual({ retry: false });
  });

  it("limits how often tests are sent", async () => {
    jest.mocked(consumeToken).mockResolvedValue({
      allowed: false,
      remainingTokens: 0,
      retryAfterMs: 6_000,
    });

    expect((await SEND_TEST(request("POST"), context)).status).toBe(429);
    expect(deliver).not.toHaveBeenCalled();
  });
});
