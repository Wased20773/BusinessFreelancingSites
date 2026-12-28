/**
 * @jest-environment node
 */

import { after } from "next/server";
import { BUSINESS_ID } from "@/__tests__/helpers/ids";
import { mockPrisma, resetPrismaMock } from "@/__tests__/mocks/prisma";
import { postToWebhook } from "@/lib/webhooks/postToWebhook";

jest.unmock("@/lib/webhooks/sendWebhooks");
jest.mock("@/lib/prisma", () => ({ prisma: mockPrisma }));
jest.mock("@/lib/webhooks/postToWebhook", () => ({ postToWebhook: jest.fn() }));
jest.mock("next/server", () => ({
  ...jest.requireActual("next/server"),
  after: jest.fn(),
}));

import {
  createMessage,
  deliver,
  sendWebhooks,
  sendWebhooksAfterSave,
} from "@/lib/webhooks/sendWebhooks";

const mockedPost = jest.mocked(postToWebhook);
const webhook = {
  id: "webhook-1",
  url: "https://example.com/hook",
  secretVersion: 1,
  secretReplacedAt: null,
};

const sentMessages = () =>
  mockedPost.mock.calls.map(([, , body]) => JSON.parse(body));

describe("sendWebhooks", () => {
  beforeEach(() => {
    jest.resetAllMocks();
    resetPrismaMock();
    jest.useFakeTimers();
    process.env.WEBHOOK_SIGNING_KEY = "k".repeat(32);
    mockedPost.mockResolvedValue({ status: 200, error: null });
    mockPrisma.webhook.findMany.mockResolvedValue([webhook]);
    mockPrisma.location.findMany.mockResolvedValue([{ id: "a" }, { id: "b" }]);
  });

  afterEach(() => {
    jest.useRealTimers();
    delete process.env.WEBHOOK_SIGNING_KEY;
  });

  async function deliverWithRetries() {
    const delivery = deliver(webhook, createMessage("data.changed"), {
      retry: true,
    });
    await jest.runAllTimersAsync();

    return delivery;
  }

  it.each([
    ["business", undefined, ["business"], []],
    ["location", undefined, ["locations"], []],
    [
      "location",
      "a",
      ["locations", "schedule", "menu", "contacts", "socials"],
      ["a"],
    ],
    ["schedule", "a", ["schedule"], ["a", "b"]],
    ["menu", "a", ["menu"], ["a", "b"]],
    ["contacts", "a", ["contacts"], ["a", "b"]],
    ["socials", "a", ["socials"], ["a", "b"]],
  ] as const)(
    "describes a %s save (location: %s)",
    async (saved, locationId, areas, locationIds) => {
      await sendWebhooks(saved, BUSINESS_ID, locationId);

      expect(sentMessages()).toEqual([
        {
          id: expect.any(String),
          version: 1,
          type: "data.changed",
          areas,
          locationIds,
          createdAt: expect.any(String),
        },
      ]);
    },
  );

  it("only looks for the business's active webhooks", async () => {
    mockPrisma.webhook.findMany.mockResolvedValue([]);
    await sendWebhooks("menu", BUSINESS_ID, "a");

    expect(mockPrisma.webhook.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { businessId: BUSINESS_ID, isActive: true },
      }),
    );
    expect(mockedPost).not.toHaveBeenCalled();
  });

  it.each([500, 503, 408, 429, null])(
    "tries 3 times after %s, with the same id",
    async (status) => {
      mockedPost.mockResolvedValue(
        status === null
          ? { status, error: "Timed out" }
          : { status, error: null },
      );

      const result = await deliverWithRetries();

      expect(result.delivered).toBe(false);
      expect(mockedPost).toHaveBeenCalledTimes(3);
      expect(new Set(sentMessages().map(({ id }) => id)).size).toBe(1);

      const timestamps = mockedPost.mock.calls.map(
        ([, headers]) => headers["X-Webhook-Timestamp"],
      );
      expect(new Set(timestamps).size).toBe(3);
    },
  );

  it.each([301, 400, 401, 404, 410])("tries once after %s", async (status) => {
    mockedPost.mockResolvedValue({ status, error: null });
    await deliverWithRetries();

    expect(mockedPost).toHaveBeenCalledTimes(1);
  });

  it("does not try a refused address again", async () => {
    mockedPost.mockResolvedValue({
      status: null,
      error: "Address not allowed",
    });
    await deliverWithRetries();

    expect(mockedPost).toHaveBeenCalledTimes(1);
  });

  it("stops once it's delivered and saves the last result", async () => {
    mockedPost.mockResolvedValueOnce({ status: 500, error: null });

    expect((await deliverWithRetries()).delivered).toBe(true);
    expect(mockedPost).toHaveBeenCalledTimes(2);
    expect(mockPrisma.webhook.updateMany).toHaveBeenCalledWith({
      where: { id: webhook.id },
      data: { lastSentAt: expect.any(Date), lastStatus: 200, lastError: null },
    });
  });

  it("still sends to the others when one fails", async () => {
    const log = jest.spyOn(console, "error").mockImplementation(() => {});
    mockPrisma.webhook.findMany.mockResolvedValue([
      webhook,
      { ...webhook, id: "webhook-2" },
    ]);
    mockedPost.mockRejectedValueOnce(new Error("broken"));

    await sendWebhooks("business", BUSINESS_ID);

    expect(mockedPost).toHaveBeenCalledTimes(2);
    expect(mockPrisma.webhook.updateMany).toHaveBeenCalledTimes(1);
    log.mockRestore();
  });

  it("sends after the answer, and never throws", async () => {
    const log = jest.spyOn(console, "error").mockImplementation(() => {});
    mockPrisma.webhook.findMany.mockRejectedValue(new Error("no table"));

    sendWebhooksAfterSave("menu", BUSINESS_ID, "a");
    expect(mockPrisma.webhook.findMany).not.toHaveBeenCalled();

    const work = jest.mocked(after).mock.calls[0][0] as () => Promise<void>;
    await expect(work()).resolves.toBeUndefined();
    log.mockRestore();
  });
});
