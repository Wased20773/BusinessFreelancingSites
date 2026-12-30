---
title: Webhooks Plan
code-path:
  - packages/database/prisma/schema.prisma
  - platform/src/lib/redis/clearsCache.ts
  - platform/src/lib/billing/plans.ts
  - platform/src/lib/webhooks
  - platform/src/app/api/businesses/[businessId]/webhooks
  - platform/src/components/ui/webhooks
  - platform/src/data/guides.ts
  - platform/src/data/backends.ts

last-verified: 2026-12-30
status: built
---

# Webhooks Plan

## Overview

When someone saves a change in the dashboard, it should show on the client website almost instantly.

Our API already sends the new data right after a save (see the [Caching Plan](caching-plan.md)). But a client site that keeps its own copy doesn't ask us again until that copy expires, after 10 seconds or more, depending on the site. A **webhook** fixes that: we send the site a short message saying "the menu changed", and the site drops its copy.

This is built, and the Webhooks guide has the client site's code for every backend in the framework selector.

## Setting it up

1. Run the `20261227120000_webhooks` migration.
2. Add `WEBHOOK_SIGNING_KEY` to the platform's env file: a random value of at least 32 characters, different for the live site. Changing it later replaces every webhook's secret, with no 24 hours of overlap.

## How it works

```text
Owner saves a change
  → Save to the database
  → Clear our own cache
  → Answer the owner (they never wait for the webhook)
  → Send a message to each of the business's webhook addresses
      → The client site checks that the message is really from us
      → The client site drops its copy of what changed
  → The next visitor gets the new data
```

- **Our cache is cleared first.** Otherwise the client site could fetch the old answer again.
- **Visitors see the change on their next page load.** A page that is already open doesn't change by itself.
- **It's optional.** A site without a webhook keeps working and updates when its copy expires.

## The message

We send what changed, not the data itself. The site then asks our API for the new data like it always does.

```http
POST https://tacoselguero.com/api/webhook
Content-Type: application/json
X-Webhook-Timestamp: 1798392000
X-Webhook-Signature: 5f2b...
```

```json
{
  "id": "UUID",
  "version": 1,
  "type": "data.changed",
  "areas": ["menu"],
  "locationIds": ["UUID"],
  "createdAt": "2026-12-27T20:00:00.000Z"
}
```

| Saved                                    | `areas`                                                | `locationIds`                          |
| ---------------------------------------- | ------------------------------------------------------ | -------------------------------------- |
| Business details or image                | `business`                                             | Empty                                  |
| A new location                           | `locations`                                            | Empty                                  |
| A location's information, or deleting it | `locations`, `schedule`, `menu`, `contacts`, `socials` | That location                          |
| Business days and hours                  | `schedule`                                             | Every location, since it may be synced |
| Categories, items, options and add-ons   | `menu`                                                 | Every location, since it may be synced |
| Contacts                                 | `contacts`                                             | Every location, since it may be synced |
| Social links                             | `socials`                                              | Every location, since it may be synced |

These are the same areas the cache uses, so both follow one rule.

- `id` stays the same when we try again, so a site can tell a repeat from a new message.
- `version` lets us change the message later without breaking sites. New fields can be added at any time. Removing or renaming one needs a new version.

## How a site knows it's from us

Anyone can send a request to a public address, so every message is **signed**.

- Each webhook has its own **secret**, shown once when it's created. The developer puts it in the site's env file.
- We sign the timestamp and the message with the secret (HMAC SHA-256) and send the result in `X-Webhook-Signature`.
- The site does the same with its copy of the secret. If the results match, the message is from us and wasn't changed.
- Messages older than 5 minutes are refused, so a copied message can't be sent again later.

**We don't store the secret in the database.** We make it from the webhook's ID and version, using one private key in our env file (`WEBHOOK_SIGNING_KEY`). A leaked database would not leak any secrets. "Replace secret" raises the version, which makes a new secret.

**Replacing a secret doesn't cause downtime.** For 24 hours we sign each message with both the new and the old secret, separated by a comma in `X-Webhook-Signature`. The site keeps working with either one until its env file is updated.

## Sending safely

The address is typed in by a user, and our server calls it. Without checks, someone could point it at our own private systems.

- Only `https://` addresses. `http://localhost` is allowed in development only.
- Only the normal `https` port. Usernames and passwords in the address are refused.
- The address must lead to a public server. Private and internal IP addresses are refused, checked **every time we send**, because an address can be changed later.
- Redirects are not followed.
- We stop waiting after 10 seconds, and never show the site's answer to the user, only its status code.

## When a site is down

- We try up to **3 times**: right away, after about 5 seconds, and after about 30 seconds. Any `2xx` answer means it worked.
- Each wait is a little random, so many failed messages don't all come back at the same moment.
- We only try again when it could help: no answer, a `5xx`, a `408` or a `429` (too many requests). Other `4xx` answers, such as a wrong secret, would fail again, so we stop.
- Every try is signed again with the current time, so a late one isn't refused as old.
- After that we give up on that message. The site still updates when its own copy expires, so nothing stays old for long.
- The webhook's page shows the last result, for example "Delivered 2 minutes ago" or "Failed: 500", so a developer can see that something is wrong.
- Sending runs after the owner has their answer (`after()` in Next.js), so a slow site never slows down a save.

If our server restarts in the middle of the retries, that message is lost. That is fine for now because of the expiry. A queue would fix it later.

## In the workspace

A **Webhooks** section on the API Keys page, since the same people set up both.

- **Create:** a name and an address. The secret is shown once, with a copy button.
- **Edit:** name, address, and an Active checkbox.
- **Send test:** sends a real signed message with `"type": "test"` and shows the result.
- **Replace secret** and **Delete.** Replacing twice within 24 hours stops the first secret right away.

It uses the same access levels as API keys.

## Database

**Webhook**

| Field                    | Type        | Notes                                              |
| ------------------------ | ----------- | -------------------------------------------------- |
| `id`                     | `String`    |                                                    |
| `businessId`             | `String`    | Deleted with the business                          |
| `name`                   | `String`    | For example "Main website"                         |
| `url`                    | `String`    |                                                    |
| `isActive`               | `Boolean`   | Default true                                       |
| `secretVersion`          | `Int`       | Default 1. Goes up when the secret is replaced     |
| `secretReplacedAt`       | `DateTime?` | The old secret also signs for 24 hours after this  |
| `lastSentAt`             | `DateTime?` |                                                    |
| `lastStatus`             | `Int?`      | The site's status code. Empty if it never answered |
| `lastError`              | `String?`   | A short reason, for example "Timed out"            |
| `createdAt`, `updatedAt` | `DateTime`  |                                                    |

`PlanLimits` also gets `maxWebhooks`: 1, 3, 10 and 25, the same as API keys. Like the other limits, these are placeholders until pricing is final.

## The client site's side

This has to be as little work as possible, and work in any framework. The developer copies two things, a check and a route that uses it, and adds a tag to each fetch.

### 1. The check (every JavaScript framework)

Plain JavaScript, the same everywhere:

```js
// app/lib/webhookCheck.js
import { createHmac, timingSafeEqual } from "node:crypto";

export function isFromPlatform(body, timestamp, signatures) {
  const isRecent = Math.abs(Date.now() / 1000 - Number(timestamp)) < 300;
  if (!isRecent || !signatures) return false;

  const expected = createHmac("sha256", process.env.WEBHOOK_SECRET)
    .update(`${timestamp}.${body}`)
    .digest();

  // There are two signatures for a day after the secret is replaced.
  return signatures.split(",").some((signature) => {
    const received = Buffer.from(signature, "hex");

    return (
      received.length === expected.length && timingSafeEqual(received, expected)
    );
  });
}
```

`body` must be the message exactly as it arrived, before it is turned into JSON.

### 2. The tag and the route

This is the Next.js version. Next.js keeps the saved answers, so the site needs a way to drop them. Put the same tag on every fetch:

```js
next: { revalidate: 300, tags: ["business-platform"] },
```

Then drop everything with that tag when a message arrives:

```js
// app/api/webhook/route.js
import { revalidateTag } from "next/cache";
import { isFromPlatform } from "../../lib/webhookCheck";

export async function POST(request) {
  const body = await request.text();
  const timestamp = request.headers.get("x-webhook-timestamp");
  const signatures = request.headers.get("x-webhook-signature");

  if (!isFromPlatform(body, timestamp, signatures)) {
    return new Response("Invalid signature", { status: 401 });
  }

  revalidateTag("business-platform", { expire: 0 }); // clears the saved answers

  return new Response("OK");
}
```

### Good to know

- **Drop everything, not just what changed.** The route drops every saved answer, so there are no area names to match or mistype. It costs a few extra calls after a save, and our own cache answers most of them. A site that wants to be exact can still use `areas`.
- **Keep the timer on.** It covers a lost message. With a webhook, a site can keep answers longer, such as 5 minutes, and make fewer calls. The limit is 30 minutes, because image links stop working after 1 hour.
- **Sites on several servers.** When Next.js runs on several servers without a shared cache, each one keeps its own saved answers, and a message only reaches one. Those sites should keep the 10-second timer, or set up a shared cache.
- **Sites with no server** (only browser code) can't receive messages. They call our API on each visit.

### Other frameworks and languages

The steps for each backend are the `webhookCache` and `webhookRoute` slots in `data/backends.ts`. The message and signature are the same for all of them. What differs:

| Backend                | How it clears the cache              | Good to know                                                                                                                                          |
| ---------------------- | ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Express                | `cache.clear()`                      | `express.text()` keeps the message exactly as we sent it. The route goes above `express.json()`.                                                      |
| Flask, FastAPI, Django | `session.cache.clear()`              | The cache moves from memory to a file (`backend="sqlite"`), because a live server often runs several copies of itself and a message only reaches one. |
| Django                 | Same                                 | `csrf_exempt` lets our message in.                                                                                                                    |
| Spring Boot            | Clears every cache in `CacheManager` |                                                                                                                                                       |
| ASP.NET Core           | `EvictByTagAsync` with a tag         |                                                                                                                                                       |
| Laravel                | `Cache::flush()`                     | Clears the whole Laravel cache. `withoutMiddleware('web')` lets our message in.                                                                       |

**Spring Boot and a local platform:** Java asks a plain `http://` address to switch to HTTP/2, and `next dev` closes the connection. A Spring site can't call `http://localhost:3000`. It works with an `https://` address, such as the live site or a tunnel.

## Best practices we checked

From Donal Tobin's webhook article (Integrate.io, February 6, 2026). Most of it is about receiving webhooks that carry data, such as orders. Ours only say that something changed, so some parts don't apply.

| Practice                                       | What we do                                                           |
| ---------------------------------------------- | -------------------------------------------------------------------- |
| Sign messages, compare in constant time        | Yes, in the check                                                    |
| Refuse old messages                            | Yes, older than 5 minutes                                            |
| HTTPS only                                     | Yes                                                                  |
| Replace secrets without downtime               | Yes, both secrets work for 24 hours                                  |
| Answer fast                                    | The site's route only drops saved answers, which takes no time       |
| Handle repeats and any order                   | Safe already: dropping saved answers twice does no harm              |
| Retry with growing, slightly random waits      | Yes, 3 tries                                                         |
| Send as little data as possible                | Yes, only area names and location IDs                                |
| Version the message                            | Yes, `version`                                                       |
| Show what's failing                            | The last result for now. A history and alerts are later improvements |
| Queue, and a list of failed messages to resend | Not now. A lost message only means the site waits for its timer      |
| Compare data regularly to find gaps            | Not needed: the timer does this                                      |
| Allow only known IP addresses                  | No. Our address can change, and the signature already proves it's us |

## Build steps

All done. Step 7 was tried on December 27, 2026: an edit showed on both sites within about 0.2 seconds of the save. The sample message from step 2 is in `src/__tests__/lib/webhooks/sample-message.json`.

1. Database: the `Webhook` model and its migration. Bryan runs it.
2. Signing: make the secret, sign a message, and test both against the client code above. Save one sample message for testing other languages.
3. Sending: address checks, timeout, retries, and saving the last result.
4. Send from the same wrapper that clears the cache (`clearsCache`), so no save route can be missed. It must also send when our cache is off.
5. Routes to create, edit, delete, test, and replace the secret, with the plan limit.
6. The Webhooks section on the API Keys page.
7. Try the whole flow with two small local sites, one in Next.js and one in plain JavaScript: edit an item, reload the site, see the change.
8. Tests:
   - A valid message is accepted. A wrong secret, a changed body and an old message are refused.
   - The old secret works for 24 hours after a replacement, then stops.
   - `5xx`, `408`, `429` and no answer are tried again. Other `4xx` answers are not.
   - A slow or broken site never slows down or fails a save.
   - Private addresses and redirects are refused.
   - Every save route sends a message, also when the cache is off.
9. A developer guide, the Documentation page, and the Caching guide's "When changes show up" step.

## Design decisions

- **Send what changed, not the data.** Messages stay tiny, can arrive twice or out of order without harm, and never carry business data.
- **Plain JavaScript first, Next.js only where needed.** The check is shared by every framework. Only dropping the saved answers differs, because Next.js keeps its own.
- **One message per save,** not one per location. A synced save across 5 locations is still one message.
- **No queue at first.** Expiry already covers a lost message, and a queue is another service to pay for and look after.
- **Webhook calls don't count toward the rate limit.** The calls the site makes to our API afterward do, like always.
- **Not tied to an API key.** Replacing a leaked key shouldn't break the webhook.

- **Every plan gets webhooks.** Messages cost us almost nothing, and instant updates are a main selling point.

## Later improvements

- A queue, so retries survive a restart and can go on for hours.
- A history of sent messages, instead of only the last one.
- Joining many quick edits into one message.
- An email to the owner when a webhook keeps failing (needs the email system).

## Open questions

- The final number of webhooks per plan, to decide together with the other limits.
