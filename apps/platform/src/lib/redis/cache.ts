import { randomUUID } from "crypto";
import { runOnCache } from "@/lib/redis/cacheClient";

/*
 *   Saved API answers, grouped by business, location and area.
 *   See docs/caching-plan.md.
 **/

export type CacheCopy = "public" | "dashboard";

export type CacheGroup = { businessId: string; copy: CacheCopy } & (
  | { area: "business" | "locations" }
  | { area: "schedule" | "menu" | "contacts" | "socials"; locationId: string }
);

export type CacheRead<T> = {
  value: T | null;
  version: string | null; // pass to saveToCache; null means don't save
};

const EXPIRY_SECONDS = 300;
const EXTRA_SECONDS = 60;
// Only has to outlive the slowest request.
const VERSION_SECONDS = 3_600;

// Saves only if the group wasn't cleared since the version was read.
const SAVE_SCRIPT = `
  if (redis.call("GET", KEYS[2]) or "") ~= ARGV[1] then
    return 0
  end

  redis.call("HSET", KEYS[1], ARGV[2], ARGV[3])
  redis.call("EXPIRE", KEYS[1], ARGV[4], "NX")

  return 1
`;

export function cacheKey(group: CacheGroup): string {
  const place =
    "locationId" in group
      ? `${group.businessId}:${group.locationId}`
      : group.businessId;

  return `cache:${place}:${group.area}:${group.copy}`;
}

const versionKey = (group: CacheGroup) => `${cacheKey(group)}:version`;

export async function readFromCache<T>(
  group: CacheGroup,
  field: string,
): Promise<CacheRead<T>> {
  const found = await runOnCache((client) =>
    client
      .multi()
      .hGet(cacheKey(group), field)
      .get(versionKey(group))
      .exec<"typed">(),
  );

  if (!found) return { value: null, version: null };

  const [saved, version] = found;

  return {
    value: saved ? (JSON.parse(saved) as T) : null,
    version: version ?? "",
  };
}

export async function saveToCache(
  group: CacheGroup,
  field: string,
  value: unknown,
  version: string | null,
): Promise<void> {
  if (version === null) return;

  const expiry =
    EXPIRY_SECONDS + Math.floor(Math.random() * (EXTRA_SECONDS + 1));

  await runOnCache((client) =>
    client.eval(SAVE_SCRIPT, {
      keys: [cacheKey(group), versionKey(group)],
      arguments: [version, field, JSON.stringify(value), String(expiry)],
    }),
  );
}

// Call after the database save. Use the returned version to save the new answer.
export async function clearCache(group: CacheGroup): Promise<string | null> {
  const version = randomUUID();

  const cleared = await runOnCache((client) =>
    client
      .multi()
      .del(cacheKey(group))
      .set(versionKey(group), version, {
        expiration: { type: "EX", value: VERSION_SECONDS },
      })
      .exec(),
  );

  return cleared ? version : null;
}
