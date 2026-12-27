import "server-only";

import { createClient } from "redis";

const CONNECT_WAIT_MS = 1_000;
const COMMAND_WAIT_MS = 500;

function connectCache(url: string) {
  const client = createClient({
    url,
    // While Redis is down, fail right away instead of waiting for it.
    disableOfflineQueue: true,
    socket: { connectTimeout: 5_000 },
  });

  client.on("error", (error) => {
    console.error("Cache Redis error:", error);
  });

  // It keeps retrying in the background after the first wait is over.
  const ready = new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, CONNECT_WAIT_MS);

    client
      .connect()
      .catch(() => undefined)
      .finally(() => {
        clearTimeout(timer);
        resolve();
      });
  });

  return { client, ready };
}

type CacheConnection = ReturnType<typeof connectCache>;

let connection: CacheConnection | undefined;

export function hasCache(): boolean {
  return Boolean(process.env.CACHE_REDIS_URL);
}

// Returns null when there is no cache, or it is down or too slow.
export async function runOnCache<T>(
  command: (client: CacheConnection["client"]) => Promise<T>,
): Promise<T | null> {
  const url = process.env.CACHE_REDIS_URL;

  if (!url) return null;

  let timer: ReturnType<typeof setTimeout> | undefined;

  try {
    connection ??= connectCache(url);
    const { client, ready } = connection;

    await ready;

    if (!client.isReady) return null;

    return await Promise.race([
      command(client),
      new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error("The cache took too long to answer")),
          COMMAND_WAIT_MS,
        );
      }),
    ]);
  } catch (error) {
    console.error("Cache command failed:", error);
    return null;
  } finally {
    clearTimeout(timer);
  }
}
