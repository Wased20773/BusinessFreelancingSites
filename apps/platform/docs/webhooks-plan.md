---
title: Webhooks Plan
code-path:
  - packages/database/prisma/schema.prisma
  - platform/src/lib/redis/clearsCache.ts
  - platform/src/lib/billing/plans.ts
  - platform/src/app/api/businesses/[businessId]/webhooks (new)
  - platform/src/data/guides.ts

last-verified: 2026-12-27
status: planning
---

# Webhooks Plan

## Overview

When someone saves a change in the dashboard, it should show on the client website almost instantly.

Our API already sends the new data right after a save (see the [Caching Plan](caching-plan.md)). But a client site that keeps its own copy doesn't ask us again until that copy expires, after 10 seconds or more, depending on the site. A **webhook** fixes that: we send the site a short message saying "the menu changed", and the site drops its copy.

Nothing here is built yet.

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

## How a site knows it's from us

Anyone can send a request to a public address, so every message is **signed**.

- Each webhook has its own **secret**, shown once when it's created. The developer puts it in the site's env file.
- We sign the timestamp and the message with the secret (HMAC SHA-256) and send the result in `X-Webhook-Signature`.
- The site does the same with its copy of the secret. If the results match, the message is from us and wasn't changed.
- Messages older than 5 minutes are refused, so a copied message can't be sent again later.

**We don't store the secret in the database.** We make it from the webhook's ID and version, using one private key in our env file (`WEBHOOK_SIGNING_KEY`). A leaked database would not leak any secrets. "Replace secret" raises the version, which makes a new secret.

## Sending safely

The address is typed in by a user, and our server calls it. Without checks, someone could point it at our own private systems.

- Only `https://` addresses. `http://localhost` is allowed in development only.
- The address must lead to a public server. Private and internal IP addresses are refused, checked **every time we send**, because an address can be changed later.
- Redirects are not followed.
- We stop waiting after 5 seconds, and never show the site's answer to the user, only its status code.

## When a site is down

- We try **3 times**: right away, after 5 seconds, and after 30 seconds. Any `2xx` answer means it worked.
- After that we give up on that message. The site still updates when its own copy expires, so nothing stays old for long.
- The webhook's page shows the last result, for example "Delivered 2 minutes ago" or "Failed: 500", so a developer can see that something is wrong.
- Sending runs after the owner has their answer (`after()` in Next.js), so a slow site never slows down a save.

If our server restarts in the middle of the retries, that message is lost. That is fine for now because of the expiry. A queue would fix it later.

## In the workspace

A **Webhooks** section on the API Keys page, since the same people set up both.

- **Create:** a name and an address. The secret is shown once, with a copy button.
- **Edit:** name, address, and an Active checkbox.
- **Send test:** sends a real signed message with `"type": "test"` and shows the result.
- **Replace secret** and **Delete.**

It uses the same access levels as API keys.

## Database

**Webhook** (new)

| Field                    | Type        | Notes                                              |
| ------------------------ | ----------- | -------------------------------------------------- |
| `id`                     | `String`    |                                                    |
| `businessId`             | `String`    | Deleted with the business                          |
| `name`                   | `String`    | For example "Main website"                         |
| `url`                    | `String`    |                                                    |
| `isActive`               | `Boolean`   | Default true                                       |
| `secretVersion`          | `Int`       | Default 1. Goes up when the secret is replaced     |
| `lastSentAt`             | `DateTime?` |                                                    |
| `lastStatus`             | `Int?`      | The site's status code. Empty if it never answered |
| `lastError`              | `String?`   | A short reason, for example "Timed out"            |
| `createdAt`, `updatedAt` | `DateTime`  |                                                    |

`PlanLimits` also gets `maxWebhooks`.

## The client site's side

This has to be as little work as possible, and work in any framework. The developer copies two things: a check, and a route that uses it.

### 1. The check (every JavaScript framework)

Plain JavaScript, the same everywhere:

```js
// webhook-check.js
import { createHmac, timingSafeEqual } from "node:crypto";

export function isFromPlatform(body, timestamp, signature) {
  const expected = createHmac("sha256", process.env.WEBHOOK_SECRET)
    .update(`${timestamp}.${body}`)
    .digest();
  const received = Buffer.from(signature ?? "", "hex");

  const isRecent = Math.abs(Date.now() / 1000 - Number(timestamp)) < 300;

  return (
    isRecent &&
    received.length === expected.length &&
    timingSafeEqual(received, expected)
  );
}
```

`body` must be the message exactly as it arrived, before it is turned into JSON.

### 2. The route

**Any framework, with `getData` from the Caching guide.** Add one function next to `getData`:

```js
export function clearSaved() {
  for (const key in saved) delete saved[key];
}
```

Then call it when a message arrives. Only the lines around it change per framework. In Express:

```js
app.post(
  "/api/webhook",
  express.text({ type: "application/json" }),
  (req, res) => {
    const timestamp = req.get("x-webhook-timestamp");
    const signature = req.get("x-webhook-signature");

    if (!isFromPlatform(req.body, timestamp, signature)) {
      return res.status(401).send("Invalid signature");
    }

    clearSaved();
    res.send("OK");
  },
);
```

**Next.js, with a tag.** Next.js keeps its own saved answers, so it needs its own way to drop them. Put the same tag on every fetch:

```js
next: { revalidate: 300, tags: ["business-platform"] },
```

```js
// app/api/webhook/route.js
import { revalidateTag } from "next/cache";

export async function POST(request) {
  const body = await request.text();
  const timestamp = request.headers.get("x-webhook-timestamp");
  const signature = request.headers.get("x-webhook-signature");

  if (!isFromPlatform(body, timestamp, signature)) {
    return new Response("Invalid signature", { status: 401 });
  }

  revalidateTag("business-platform", { expire: 0 });

  return new Response("OK");
}
```

### Good to know

- **Drop everything, not just what changed.** Both versions drop every saved answer, so there are no area names to match or mistype. It costs a few extra calls after a save, and our own cache answers most of them. A site that wants to be exact can still use `areas`.
- **Keep the timer on.** It covers a lost message. With a webhook, a site can keep answers longer, such as 5 minutes, and make fewer calls. The limit is 30 minutes, because image links stop working after 1 hour.
- **Sites on several servers.** `getData` saves in one server's memory, and a message only reaches one server. Those sites should keep the 10-second timer, or save answers somewhere shared, such as Redis.
- **Sites with no server** (only browser code) can't receive messages. They call our API on each visit.

### Other languages

Planned, after the JavaScript version is built and working. Python and Java come first, then others such as PHP and Go.

Each language needs the same three pieces: `getData`, the check, and a route. The message and signature don't change, so nothing on our side does either. To keep every version correct, all of them must pass the same test: one sample secret, timestamp, body and signature that they have to accept, and a few changed ones they have to refuse.

## Build steps

1. Database: the `Webhook` model and its migration. Bryan runs it.
2. Signing: make the secret, sign a message, and test both against the client code above. Save one sample message for testing other languages.
3. Sending: address checks, timeout, retries, and saving the last result.
4. Send from the same wrapper that clears the cache (`clearsCache`), so no save route can be missed. It must also send when our cache is off.
5. Routes to create, edit, delete, test, and replace the secret, with the plan limit.
6. The Webhooks section on the API Keys page.
7. Try the whole flow with two small local sites, one in Next.js and one in plain JavaScript: edit an item, reload the site, see the change.
8. A developer guide, the Documentation page, and the Caching guide's "When changes show up" step.

## Design decisions

- **Send what changed, not the data.** Messages stay tiny, can arrive twice or out of order without harm, and never carry business data.
- **Plain JavaScript first, Next.js only where needed.** The check is shared by every framework. Only dropping the saved answers differs, because Next.js keeps its own.
- **One message per save,** not one per location. A synced save across 5 locations is still one message.
- **No queue at first.** Expiry already covers a lost message, and a queue is another service to pay for and look after.
- **Webhook calls don't count toward the rate limit.** The calls the site makes to our API afterward do, like always.
- **Not tied to an API key.** Replacing a leaked key shouldn't break the webhook.

## Later improvements

- The client code in other languages (see [Other languages](#other-languages)).
- A queue, so retries survive a restart and can go on for hours.
- A history of sent messages, instead of only the last one.
- Joining many quick edits into one message.
- An email to the owner when a webhook keeps failing (needs the email system).

## Open questions

1. **Which plans get webhooks?** Suggested: every plan, with 1 on Free. Messages cost us almost nothing, and instant updates are a main selling point.
2. **How many per plan?** Suggested: the same numbers as API keys (1, 3, 10, 25), since a business usually needs one of each per website.
3. **Where does it live?** Suggested: a section on the API Keys page. The other choice is its own tab in the sidebar.
