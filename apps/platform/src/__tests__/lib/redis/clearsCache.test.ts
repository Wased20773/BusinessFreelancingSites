/** @jest-environment node */

import { NextResponse } from "next/server";
import { readdirSync, readFileSync } from "fs";
import { join } from "path";
import { createRouteContext } from "@/__tests__/helpers/route";
import { mockPrisma, resetPrismaMock } from "@/__tests__/mocks/prisma";
import { cacheKey, clearCache } from "@/lib/redis/cache";
import { hasCache } from "@/lib/redis/cacheClient";
import { clearsCache, type SavedArea } from "@/lib/redis/clearsCache";
import { sendWebhooksAfterSave } from "@/lib/webhooks/sendWebhooks";

jest.mock("@/lib/prisma", () => ({ prisma: mockPrisma }));

jest.mock("@/lib/redis/cache", () => ({
  ...jest.requireActual("@/lib/redis/cache"),
  clearCache: jest.fn(),
}));

const mockClear = jest.mocked(clearCache);
const mockHasCache = jest.mocked(hasCache);
const mockSend = jest.mocked(sendWebhooksAfterSave);
const request = new Request("http://localhost", { method: "PATCH" });
const context = () =>
  createRouteContext({ businessId: "b1", locationId: "l1" });

async function save(area: SavedArea, status = 200) {
  const handler = async () => NextResponse.json({ ok: true }, { status });
  return clearsCache(area, handler)(request, context());
}

const clearedKeys = () =>
  mockClear.mock.calls.map(([group]) => cacheKey(group)).sort();

beforeEach(() => {
  jest.resetAllMocks();
  resetPrismaMock();
  mockHasCache.mockReturnValue(true);
  mockPrisma.location.findMany.mockResolvedValue([
    { id: "l1" },
    { id: "l2" },
  ] as never);
});

describe("clearsCache", () => {
  it("clears the saved area at every location, since it may be synced", async () => {
    await save("menu");

    expect(clearedKeys()).toEqual([
      "cache:b1:l1:menu:dashboard",
      "cache:b1:l1:menu:public",
      "cache:b1:l2:menu:dashboard",
      "cache:b1:l2:menu:public",
    ]);
  });

  it("clears the locations list and everything in a saved location", async () => {
    await save("location");

    expect(clearedKeys()).toEqual(
      [
        "cache:b1:locations",
        "cache:b1:l1:contacts",
        "cache:b1:l1:menu",
        "cache:b1:l1:schedule",
        "cache:b1:l1:socials",
      ]
        .flatMap((key) => [`${key}:dashboard`, `${key}:public`])
        .sort(),
    );
  });

  it("clears only the business details for a business save", async () => {
    await save("business");

    expect(clearedKeys()).toEqual([
      "cache:b1:business:dashboard",
      "cache:b1:business:public",
    ]);
  });

  it("clears nothing when the save was refused", async () => {
    await save("menu", 403);

    expect(mockClear).not.toHaveBeenCalled();
  });

  it("clears after a 500, since part of it may be saved", async () => {
    await save("menu", 500);

    expect(mockClear).toHaveBeenCalled();
  });

  it("still reports the save as done when clearing fails", async () => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    mockPrisma.location.findMany.mockRejectedValue(new Error("down"));

    expect((await save("menu")).status).toBe(200);
  });

  it("does nothing extra without a cache", async () => {
    mockHasCache.mockReturnValue(false);

    await save("menu");

    expect(mockPrisma.location.findMany).not.toHaveBeenCalled();
    expect(mockClear).not.toHaveBeenCalled();
  });
});

describe("webhooks after a save", () => {
  it("sends them once the cache is cleared", async () => {
    await save("menu");

    expect(mockSend).toHaveBeenCalledTimes(1);
    expect(mockSend).toHaveBeenCalledWith("menu", "b1", "l1");
    expect(mockSend.mock.invocationCallOrder[0]).toBeGreaterThan(
      Math.max(...mockClear.mock.invocationCallOrder),
    );
  });

  it("sends them without a cache too", async () => {
    mockHasCache.mockReturnValue(false);
    await save("menu");

    expect(mockSend).toHaveBeenCalledTimes(1);
  });

  it("sends them when clearing the cache fails", async () => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    mockPrisma.location.findMany.mockRejectedValue(new Error("down"));
    await save("menu");

    expect(mockSend).toHaveBeenCalledTimes(1);
  });

  it("sends nothing when the save was refused", async () => {
    await save("menu", 403);

    expect(mockSend).not.toHaveBeenCalled();
  });

  it("still reports the save as done when sending can't start", async () => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    mockSend.mockImplementation(() => {
      throw new Error("broken");
    });

    expect((await save("menu")).status).toBe(200);
  });
});

describe("save routes", () => {
  const root = join(process.cwd(), "src/app/api/businesses/[businessId]");
  // These save nothing the public API returns.
  const NOT_CACHED = /^(api-keys|billing|leave|users|webhooks)\//;

  const routes = readdirSync(root, { recursive: true })
    .map((file) => String(file).replaceAll("\\", "/"))
    .filter((file) => file.endsWith("route.ts") && !NOT_CACHED.test(file));

  it.each(routes)("%s clears the cache on every save", (file) => {
    const code = readFileSync(join(root, file), "utf8");

    expect(code).not.toMatch(
      /export (async )?function (POST|PUT|PATCH|DELETE)\b/,
    );
    for (const [, value] of code.matchAll(
      /export const (?:POST|PUT|PATCH|DELETE) = (\w+)/g,
    )) {
      expect(value).toBe("clearsCache");
    }
  });
});
