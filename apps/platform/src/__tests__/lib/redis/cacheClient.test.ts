/** @jest-environment node */

import { createClient } from "redis";

jest.mock("server-only", () => ({}), { virtual: true });
jest.mock("redis", () => ({ createClient: jest.fn() }));

const mockCreate = createClient as jest.Mock;

// A fresh module each time, since the connection is kept between calls.
function loadRunOnCache() {
  let loaded!: typeof import("@/lib/redis/cacheClient");
  jest.isolateModules(() => {
    loaded = jest.requireActual("@/lib/redis/cacheClient");
  });
  return loaded.runOnCache;
}

function useClient(isReady: boolean, connect = Promise.resolve()) {
  const client = { isReady, on: jest.fn(), connect: jest.fn(() => connect) };
  mockCreate.mockReturnValue(client);
  return client;
}

describe("runOnCache", () => {
  const originalUrl = process.env.CACHE_REDIS_URL;

  beforeEach(() => {
    process.env.CACHE_REDIS_URL = "redis://cache";
    jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  afterAll(() => {
    if (originalUrl === undefined) delete process.env.CACHE_REDIS_URL;
    else process.env.CACHE_REDIS_URL = originalUrl;
  });

  it("does nothing when no cache is set up", async () => {
    delete process.env.CACHE_REDIS_URL;
    const command = jest.fn();

    await expect(loadRunOnCache()(command)).resolves.toBeNull();
    expect(mockCreate).not.toHaveBeenCalled();
    expect(command).not.toHaveBeenCalled();
  });

  it("connects once and returns each command's result", async () => {
    const client = useClient(true);
    const run = loadRunOnCache();

    await expect(run(async () => "a")).resolves.toBe("a");
    await expect(run(async () => "b")).resolves.toBe("b");
    expect(client.connect).toHaveBeenCalledTimes(1);
  });

  it("returns null when the command fails", async () => {
    useClient(true);

    await expect(
      loadRunOnCache()(() => Promise.reject(new Error("closed"))),
    ).resolves.toBeNull();
  });

  it("stops waiting for a connection that never opens", async () => {
    jest.useFakeTimers();
    useClient(false, new Promise(() => {}));
    const command = jest.fn();

    const result = loadRunOnCache()(command);
    await jest.advanceTimersByTimeAsync(1_000);

    await expect(result).resolves.toBeNull();
    expect(command).not.toHaveBeenCalled();
  });

  it("stops waiting for a command that never answers", async () => {
    jest.useFakeTimers();
    useClient(true);

    const result = loadRunOnCache()(() => new Promise(() => {}));
    await jest.advanceTimersByTimeAsync(500);

    await expect(result).resolves.toBeNull();
  });
});
