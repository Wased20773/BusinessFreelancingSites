/** @jest-environment node */

import { NextResponse } from "next/server";
import { readFromCache, saveToCache, type CacheGroup } from "@/lib/redis/cache";
import { cachedResponse } from "@/lib/redis/cachedResponse";

jest.mock("@/lib/redis/cache", () => ({
  readFromCache: jest.fn(),
  saveToCache: jest.fn(),
}));

const mockRead = jest.mocked(readFromCache);
const mockSave = jest.mocked(saveToCache);

const group: CacheGroup = {
  businessId: "b1",
  locationId: "l1",
  area: "menu",
  copy: "public",
};
const PATH = "/api/business/menu";
const load = jest.fn();

describe("cachedResponse", () => {
  it("answers from the cache without loading", async () => {
    mockRead.mockResolvedValue({ value: { categories: [] }, version: "v1" });

    const response = await cachedResponse(group, PATH, load);

    expect(response.headers.get("X-Cache")).toBe("HIT");
    await expect(response.json()).resolves.toEqual({ categories: [] });
    expect(load).not.toHaveBeenCalled();
  });

  it("loads and saves the answer when it isn't cached", async () => {
    mockRead.mockResolvedValue({ value: null, version: "v1" });
    load.mockResolvedValue(NextResponse.json({ categories: [] }));

    const response = await cachedResponse(group, PATH, load);

    expect(response.headers.get("X-Cache")).toBe("MISS");
    await expect(response.json()).resolves.toEqual({ categories: [] });
    expect(mockSave).toHaveBeenCalledWith(
      group,
      PATH,
      { categories: [] },
      "v1",
    );
  });

  it("still answers when the cache is down", async () => {
    mockRead.mockResolvedValue({ value: null, version: null });
    load.mockResolvedValue(NextResponse.json({ categories: [] }));

    const response = await cachedResponse(group, PATH, load);

    expect(response.status).toBe(200);
    expect(response.headers.get("X-Cache")).toBe("BYPASS");
    expect(mockSave).not.toHaveBeenCalled();
  });

  it("never saves an error", async () => {
    mockRead.mockResolvedValue({ value: null, version: "v1" });
    load.mockResolvedValue(NextResponse.json({ error: "No" }, { status: 404 }));

    const response = await cachedResponse(group, PATH, load);

    expect(response.status).toBe(404);
    expect(mockSave).not.toHaveBeenCalled();
  });
});
