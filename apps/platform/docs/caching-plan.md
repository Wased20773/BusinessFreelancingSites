---
title: Caching Plan
code-path:
  - /platform/src/app/api/business
  - /platform/src/app/api/businesses/[businessId]
  - /platform/src/lib/auth/authenticateBusinessReadAccess.ts
  - /platform/src/lib/api-keys/authenticateBusinessApiKey.ts
  - /platform/src/lib/redis/client.ts
  - /platform/src/lib/redis/cacheClient.ts
  - /platform/src/lib/redis/cache.ts
  - /platform/src/lib/redis/cachedResponse.ts
  - /platform/src/lib/redis/clearsCache.ts
  - /platform/src/lib/redis/tokenBucket.ts

last-verified: 2026-12-27
status: in progress
---

# Caching Plan

## Overview

Client websites read their business data (business info, locations, hours, menu, contacts, socials) from the public API. Every visitor to a client site can lead to an API call, and today every call queries the database. With 10 client sites and around 1,000 visitors each, that becomes a lot of database work and cloud cost.

This plan adds a **cache**: a copy of each API answer kept in Redis for a few minutes. Most calls are answered from Redis, which is fast and cheap, and the database is only asked when the copy is missing or out of date.

**Progress:** build steps 1 to 6 are done in code: every public route uses the cache (`cachedResponse.ts`), and every save clears it (`clearsCache.ts`), both in `src/lib/redis`. The cache is off until `CACHE_REDIS_URL` is set, and the second Redis server still has to be created.

## Why a shared cache is correct here

A cache can be shared by everyone whose request gets exactly the same answer. Public business data is the same for every visitor of a client site, so one cached copy can serve all of them. Data is only cached per user when it is personal (for example a shopping cart), and none of that goes through the public API.

The technique is called **cache-aside**: look in the cache first; if the answer is there, use it; if not, read the database, save the answer to the cache, and return it.

## Two kinds of callers, two copies

The public routes are used by two kinds of callers, and they do not get the same answer:

| Caller          | Signs in with | Gets                                                                                                          |
| --------------- | ------------- | ------------------------------------------------------------------------------------------------------------- |
| Client websites | API key       | The public data                                                                                               |
| The dashboard   | Login session | The public data plus dashboard-only fields: `syncGroupId`, `isSynced`, `originalImageKey`, saved add-on links |

Sharing one copy between them would either leak dashboard-only fields to client sites, or leave the dashboard without fields its forms need. So every cached answer has **two copies**: `public` and `dashboard`. Every member's dashboard gets the same answer regardless of role, so two copies are enough.

## Read flow

A visitor opens the menu on a client's website:

```text
Visitor opens the menu page on the client's website
  → The client site's server calls the API with its key
      → Check the API key            → database (small lookup)
      → Rate limit                   → Redis #1 (rate limits)
      → Look in the cache            → Redis #2 (cache)
          ├─ found:     use the cached answer
          └─ not found: query the database → save it to Redis #2
      → Return the answer
  → The client site shows the menu (and keeps it for a few minutes)
```

- Every answer has an `X-Cache` header: `HIT` (from the cache), `MISS` (from the database) or `BYPASS` (no cache, or it is down).
- Only successful answers are saved, never errors.
- The API key check and the rate limit run first, on every call. An invalid key or a business over its limit never reaches the cache or the database.
- Caching does not give customers extra calls under their rate limit. It protects the database and lowers server cost.
- The API key lookup still reads the database on every call. It is a small, indexed lookup, so it stays as is at first (see [Later improvements](#later-improvements)).

## Edit flow

A business member saves a change in the dashboard (POST, PUT, PATCH or DELETE):

```text
Member saves a change
  → Save to the database
  → Clear the affected area's cache (both copies) for each affected location
  → The next call reads the database and fills the cache again
```

- **Clear, don't edit the cached copy.** This applies to every area, business info included. One edit can change many spots in the answer (reordering, an add-on group copied into every item that uses it, hiding a category, syncing to all locations), and two edits at the same moment could overwrite each other. After a clear, the next call runs the normal database query, so the cache always matches what the API would return.
- **The save waits for the clear,** so the next call after a save always gets the new data.
- **Old answers can't be saved.** A slow request could read the database before an edit, then save its old answer after the clear. To stop that, each group has a **version**, and clearing gives it a new one. An answer is only saved if the version is still the one it started with.
- **If the clear fails** (Redis is down or slow), the save still succeeds. An old answer can then stay until it expires.
- **Synced changes** ("Sync to all locations") can touch any location, so a save inside a location clears its area for every location of the business.
- **Editing or deleting a location** clears the Locations list and all of that location's areas. Its Schedule includes the address and settings, and client websites get a `404` for an inactive or deleted location. The request check doesn't confirm the location still exists, so without this its cached data could still be read until it expires.

## Cache keys and areas

Answers are grouped by **business, location and area**. Each group is one Redis key holding every answer for that area (a Redis hash), so one command replaces or removes the whole area.

| Area      | Group key                                     | Public routes inside it                                                                                            |
| --------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Business  | `cache:{business}:business:{copy}`            | `/api/business`                                                                                                    |
| Locations | `cache:{business}:locations:{copy}`           | `/api/business/locations`                                                                                          |
| Schedule  | `cache:{business}:{location}:schedule:{copy}` | `/api/business/locations/schedule`                                                                                 |
| Menu      | `cache:{business}:{location}:menu:{copy}`     | `/api/business/menu`, `/api/business/menu/items/{id}`, `/api/business/categories`, `/api/business/categories/{id}`, `/api/business/add-on-groups` |
| Contacts  | `cache:{business}:{location}:contacts:{copy}` | `/api/business/contacts`                                                                                           |
| Socials   | `cache:{business}:{location}:socials:{copy}`  | `/api/business/socials`                                                                                            |

`{copy}` is `public` or `dashboard`. Inside each group, the field is the route's path (for example `/api/business/categories/abc123`).

### Which saves clear which area

All save routes live under `/api/businesses/[businessId]/...`:

| Saved through                                                                        | Clears                                                          |
| ------------------------------------------------------------------------------------ | --------------------------------------------------------------- |
| `[businessId]` (business details), `image`                                           | Business                                                        |
| `locations` (create)                                                                 | Locations                                                       |
| `locations/[locationId]` (edit, delete)                                              | Locations; that location's Schedule, Menu, Contacts and Socials |
| `days`, `days/[dayId]`, `days/[dayId]/hours`, `hours/[hourId]`                       | Schedule                                                        |
| `categories` and everything under it (items, subcategories, move up/down)            | Menu                                                            |
| `items/[itemId]`, `items/[itemId]/image`                                             | Menu                                                            |
| `add-on-groups` and everything under it, `add-ons/[addOnId]` and everything under it | Menu                                                            |
| `contacts`, `contacts/[contactId]`                                                   | Contacts                                                        |
| `socials`, `socials/[socialId]`                                                      | Socials                                                         |

Members, API keys and billing routes don't change public data, so they clear nothing.

## How long answers stay cached

- **About 5 minutes, plus a little random extra:** `300s + random(0–60s)`.
- **Why it's short:** image fields (`imageKey`, `icon`) are signed links that stop working 1 hour after they are made. A cached answer must expire well before that, or client sites would show broken images.
- **Why the random extra (jitter):** keys created at the same time won't all expire at the same moment.
- **Why expiry at all,** when edits already clear the cache: it is a safety net if a clear is ever missed.
- **The expiry is set once, when the group is created.** Redis puts the expiry on the whole group, not on each field. If every new field reset it, a busy group that keeps getting new fields (for example new item IDs) would never expire, and its oldest answers would outlive the 1-hour image links. Setting it only on creation (`EXPIRE ... NX`) means the whole group always expires about 5 minutes after it was made, and the first call after a save starts a fresh group with a fresh expiry.

## Two Redis servers

Rate limits and the cache are kept in separate Redis servers, because they need opposite settings when memory fills up. Redis applies this setting to the whole server, so separate settings need separate servers.

|                     | Redis #1: rate limits                                       | Redis #2: cache                                                 |
| ------------------- | ----------------------------------------------------------- | --------------------------------------------------------------- |
| Holds               | Each business's request buckets                             | API answers                                                     |
| When memory is full | Never remove keys (`noeviction`): losing one resets a limit | Remove the least-used keys (`allkeys-lru`)                      |
| If it goes down     | Requests can't be rate limited                              | The API answers from the database instead (slower, still works) |

**The API must keep working if the cache is down.** Any cache error is treated as "not found", and the answer comes from the database.

**Memory is small.** Each business has 2 business-wide areas (Business, Locations) plus 4 areas per location (Schedule, Menu, Contacts, Socials), and each area has 2 copies (`public` and `dashboard`). A business with 3 locations has (2 + 4 × 3) × 2 = 28 keys. One menu answer is roughly tens of kilobytes, and the other areas are smaller. Ten such businesses come to about 280 keys and a few megabytes, well within the smallest Redis plans.

## Cache stampede

A **cache stampede** (or "thundering herd") is when a popular key expires during a traffic spike, and thousands of calls miss the cache and query the database at the same moment.

This plan already makes it unlikely:

- A key is only empty after an edit or when it expires, and one call fills it again.
- Jitter spreads out when different keys expire.

Jitter does not help with one very popular key (one busy restaurant's menu). If that becomes a problem, add a **short lock**: the first call to miss sets a lock in Redis and rebuilds the answer, and the other calls wait a moment for the fresh copy instead of all querying the database. A fuller version is **stale-while-revalidate**: keep serving the old copy while one call rebuilds it in the background.

## Client sites should cache too

Our cache protects our database. It does not reduce how many calls a client site makes, and those calls still count toward the business's rate limit. If a client site calls the API from every visitor's browser, 1,000 visitors arriving together can use up the limit and get `429` errors.

The Guides and Documentation should tell developers to:

- call the API from their **server**, not the visitor's browser (this also keeps the API key hidden);
- **keep the answer for a few minutes** on their side (in Next.js, `revalidate`), so 1,000 visitors cost about the same as one.

## Later improvements

- **Webhooks, so client sites update right away** (see [Webhooks](#webhooks)). The goal is for a dashboard change to show on the client site almost instantly.
- **Cache the API key lookup** in Redis, refreshed when a key is changed, turned off or deleted. That removes the last database read from cached calls.
- **The short lock** (see [Cache stampede](#cache-stampede)) if one key gets very busy.
- **A separate API address** (`api.` subdomain), so the API can move to its own servers later without client sites changing their code.
- **A CDN in front of S3** (for AWS, CloudFront). Images don't go through the API or Redis: signed links send browsers straight to S3, which charges for each download and the data sent. A CDN keeps copies close to visitors, so S3 is asked far less often.

### Webhooks

A client site that keeps its own copy only sees a change when that copy expires. A webhook fixes that: when an owner saves, we tell the client site, and it clears its copy.

1. The owner saves a change, and we clear our own cache **first**. Otherwise the client site could fetch the old answer again.
2. We send a small `POST` to the client site's webhook address: the location and the area that changed (for example `menu`), not the data itself.
3. The client site clears its copy of that area. Its next visit calls the API and gets the new answer.

What it needs:

- **An address and a secret** for each client site, set up in the workspace.
- **A signature** on every message, made with the secret, so the client site can tell it really came from us.
- **Sending in the background, with retries.** A slow or offline client site must never slow down the owner's save.
- **Every synced location.** A synced save sends a message for each location it changed.
- **Expiry stays on** as a safety net for missed messages. It must stay under 1 hour, because the signed image links stop working after that.
- **A guide with copyable code** for the client site's side.

## Build steps

1. Add the second Redis server (cache, version 7 or newer) and its client, with `allkeys-lru`. Its address goes in `CACHE_REDIS_URL`; without it, the API runs with no cache. Set Redis #1 to `noeviction`.
2. A small cache helper: read a group's field, save a field, clear a group. The expiry (with jitter) is set only when the group is created (`EXPIRE ... NX`), never when a field is added. Any Redis error, or an answer slower than half a second, counts as "not found".
3. Use it in each public route, after the API key check and rate limit, choosing the `public` or `dashboard` copy from the sign-in type.
4. One wrapper for save routes that clears an area (business, location, schedule, menu, contacts, socials) after a save.
5. Use it on every save route in the table above. An area inside a location is cleared for every location, since the save may be synced.
6. Tests: a cache hit skips the database; a miss fills the cache; each save clears the right area; the `public` copy never contains dashboard-only fields; the API still answers when the cache is down.
7. Update the Documentation and Guides with the client-side caching advice.

## Design decisions

- **Shared cache for public data.** Every visitor of a client site sees the same data, so one copy serves everyone.
- **Two copies per answer (`public` and `dashboard`).** The two callers get different fields, so they can't share one copy.
- **Clear on save, never edit the cached copy.** Editing the cached JSON would need separate code for every kind of save, and two saves at the same time could overwrite each other in the cache.
- **Clear instead of rebuild.** Rebuilding right after each save would only spare the next caller one database query, but would run up to two queries per location on every save, even when nobody is looking. Owners often make many edits in a row.
- **Grouped by business, location and area.** One command clears a whole area, nothing can be missed, and long per-ID keys aren't needed.
- **Short expiry with jitter.** Required by the 1-hour image links, and spreads expiry out.
- **Separate Redis servers for rate limits and the cache.** They need opposite memory settings.
- **The cache is optional at runtime.** If it fails, the API still answers from the database.
