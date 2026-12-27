/** @jest-environment node */

import {
  cacheKey,
  clearCache,
  readFromCache,
  saveToCache,
  type CacheGroup,
} from "@/lib/redis/cache";
import { runOnCache } from "@/lib/redis/cacheClient";

jest.mock("@/lib/redis/cacheClient", () => ({ runOnCache: jest.fn() }));

const mockRun = runOnCache as jest.Mock;

const menu: CacheGroup = {
  businessId: "b1",
  locationId: "l1",
  area: "menu",
  copy: "public",
};

describe("cacheKey", () => {
  it("keeps businesses, locations, areas and copies apart", () => {
    expect(cacheKey(menu)).toBe("cache:b1:l1:menu:public");
    expect(cacheKey({ ...menu, copy: "dashboard" })).toBe(
      "cache:b1:l1:menu:dashboard",
    );
    expect(
      cacheKey({ businessId: "b1", area: "locations", copy: "public" }),
    ).toBe("cache:b1:locations:public");
  });
});

describe("readFromCache", () => {
  it("returns the saved answer and its version", async () => {
    mockRun.mockResolvedValue(['{"name":"Tacos"}', "v1"]);

    await expect(readFromCache(menu, "/menu")).resolves.toEqual({
      value: { name: "Tacos" },
      version: "v1",
    });
  });

  it("can still save after a miss on a group that was never cleared", async () => {
    mockRun.mockResolvedValue([null, null]);

    await expect(readFromCache(menu, "/menu")).resolves.toEqual({
      value: null,
      version: "",
    });
  });

  it("counts as not found when the cache is down", async () => {
    mockRun.mockResolvedValue(null);

    await expect(readFromCache(menu, "/menu")).resolves.toEqual({
      value: null,
      version: null,
    });
  });
});

describe("saveToCache", () => {
  const evalScript = jest.fn();

  beforeEach(() => {
    mockRun.mockImplementation((command) => command({ eval: evalScript }));
  });

  it("saves the answer for 5 to 6 minutes", async () => {
    await saveToCache(menu, "/menu", { name: "Tacos" }, "v1");

    const { keys, arguments: args } = evalScript.mock.calls[0][1];
    expect(keys).toEqual([
      "cache:b1:l1:menu:public",
      "cache:b1:l1:menu:public:version",
    ]);
    expect(args.slice(0, 3)).toEqual(["v1", "/menu", '{"name":"Tacos"}']);
    expect(Number(args[3])).toBeGreaterThanOrEqual(300);
    expect(Number(args[3])).toBeLessThanOrEqual(360);
  });

  it("does nothing when the version could not be read", async () => {
    await saveToCache(menu, "/menu", {}, null);

    expect(mockRun).not.toHaveBeenCalled();
  });
});

describe("clearCache", () => {
  it("returns a new version each time", async () => {
    mockRun.mockResolvedValue([1, "OK"]);

    const first = await clearCache(menu);
    expect(first).toEqual(expect.any(String));
    expect(await clearCache(menu)).not.toBe(first);
  });

  it("returns null when the cache is down", async () => {
    mockRun.mockResolvedValue(null);

    await expect(clearCache(menu)).resolves.toBeNull();
  });
});
