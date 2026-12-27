---
title: Category Availability Plan
code-path:
  - packages/database/prisma/schema.prisma
  - platform/src/lib/businessData/selects.ts
  - platform/src/app/api/business/menu/route.ts
  - platform/src/app/api/business/categories
  - platform/src/app/api/businesses/[businessId]/locations/[locationId]/categories

last-verified: 2026-12-26
status: idea, saved for later
---

# Category Availability Plan

## Overview

Some categories come and go, such as "Taco Tuesday" or "Sunday Brunch". Customers should see them on the menu all week, but only order from them on the right day.

This plan adds one optional setting to a category: the days it is available and, if needed, a time range. Client websites can then show the category grayed out with "Tuesdays only".

It is an idea for later. Nothing here is built yet.

## Why

A category only has `isVisible` today, which shows it or hides it completely. Neither says "you can see it, but not order it right now".

| Need                                        | What to use                          |
| ------------------------------------------- | ------------------------------------ |
| Not on the menu at all, e.g. out of season  | Turn off the category's `isVisible`  |
| One item is sold out                        | Turn off the item's `isAvailable`    |
| On the menu, but only on some days or hours | **This plan**                        |

**Until this is built:** the owner can write the days in the category's description, for example "Tuesdays only, 11am–10pm".

## How it works

Nothing switches on or off in the database. The rule is saved once, and the answer is worked out each time the menu is requested:

1. The owner saves "Tuesday, 11:00–22:00" on the category.
2. A client website requests the menu. The rule is loaded with the category.
3. The code compares the rule with the current time at the location, and sends `isAvailable: true` or `false`.

This adds **no extra database calls** and no background jobs, however many businesses there are.

## The setting

In the category form, a checkbox: **Only available on certain days**. Turning it on shows:

- a checkbox for each day of the week (at least one is required);
- an optional start and end time, the same for every chosen day. Left empty means all day.

A category without the setting is always available, so existing categories don't change.

## Database

**Category**

| Field           | Type          | Notes                                      |
| --------------- | ------------- | ------------------------------------------ |
| `availableDays` | `DayOfWeek[]` | Empty means always available               |
| `availableFrom` | `String?`     | `HH:MM`, 24-hour, like `Hour.openTime`     |
| `availableTo`   | `String?`     | `HH:MM`, 24-hour. Set together with `availableFrom` |

**Location**

| Field      | Type      | Notes                              |
| ---------- | --------- | ---------------------------------- |
| `timeZone` | `String?` | For example `America/Los_Angeles`  |

## Public API

Each category gets two new fields:

```json
"isAvailable": false,
"availability": {
  "days": ["Tuesday"],
  "from": "11:00",
  "to": "22:00"
}
```

- `isAvailable` is the answer for right now.
- `availability` is the rule, so a website can show "Tuesdays only". It is `null` when the category is always available.
- Items keep their own `isAvailable`, which still only means sold out. An item can be ordered when **both** the item and its category are available. The Documentation and Guides must say this clearly.

## The hard parts

- **Time zones.** Locations don't store one today, and without it the server can't tell what day it is at the business. A location needs a time zone before this setting can be used.
- **Late hours.** 20:00–02:00 ends on the next day. When the end is earlier than the start, the hours belong to the day they **started** on: Friday 20:00–02:00 includes Saturday at 1:00.
- **Subcategories.** A subcategory is unavailable whenever its parent is. It can also have its own rule.
- **Synced categories.** The rule copies to synced categories like their other fields. Each location uses its own time zone.

## Caching

With the [Caching Plan](caching-plan.md), keep the **rule** in the cache and work out `isAvailable` after reading it. Caching the answer itself could leave it wrong for several minutes after the category opens or closes.

A client website that keeps its own copy of the menu has the same delay. It can use `availability` to work out the answer itself.

## Build steps

1. Add `timeZone` to Location: migration, location form, and a way to fill it in for existing locations.
2. Add the three fields to Category (migration).
3. One helper that takes a rule, a time zone and the current time, and returns whether it's available. Test late hours, all-day rules, clock changes (daylight saving) and different time zones.
4. The setting in the category and subcategory forms, and in their create, edit and sync routes.
5. Send `isAvailable` and `availability` from the menu and category routes.
6. Show the days in the dashboard's category list, for example "Tuesdays only".
7. Update the API Reference, Documentation and Guides.

## Design decisions

- **Work it out when requested, don't switch a field.** Switching would need a job checking every business all day, and the field would be wrong whenever the job ran late.
- **Not linked to the business schedule.** Special categories have their own hours: Sunday Brunch isn't the same as Sunday's opening hours.
- **No plain on/off `isAvailable` switch on categories.** Someone would have to flip it by hand every day. If a whole category is sold out (the fryer broke), a "Mark all items unavailable" button would cover it without changing the API.
- **One time range for all chosen days.** Different hours per day would make the form much harder to use. Add it only if businesses ask.
- **Weekly days only.** Single dates and holidays are left out for now.

## Open questions

- How is the time zone set: chosen by the owner, or guessed from the address and confirmed?
- Should items get the same setting later, or are categories enough?
