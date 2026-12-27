import { NextResponse } from "next/server";
import { readFromCache, saveToCache, type CacheGroup } from "@/lib/redis/cache";

/*
 *   Answers from the cache, or runs `load` and saves its answer.
 *   Only call it after the sign-in check and the rate limit.
 *
 *   X-Cache header: HIT (from the cache), MISS (from the database), or
 *   BYPASS (no cache, or it is down).
 **/
export async function cachedResponse(
  group: CacheGroup,
  path: string,
  load: () => Promise<NextResponse>,
): Promise<NextResponse> {
  const { value, version } = await readFromCache(group, path);

  if (value !== null) {
    return NextResponse.json(value, { headers: { "X-Cache": "HIT" } });
  }

  const response = await load();

  // Errors, like a 404, are never saved.
  if (response.status === 200) {
    if (version !== null) {
      await saveToCache(group, path, await response.clone().json(), version);
    }

    response.headers.set("X-Cache", version === null ? "BYPASS" : "MISS");
  }

  return response;
}
