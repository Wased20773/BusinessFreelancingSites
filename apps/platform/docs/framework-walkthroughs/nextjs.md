---
title: Next.js Walkthrough
code-path:
  - /platform/src/data/guides.ts
  - /platform/src/data/backends.ts
  - /platform/docs/framework-walkthroughs/containers

last-verified: 2026-12-30
status: in-progress
---

# Next.js Walkthrough

Next.js is React with a server built in. So this is the only walkthrough that has no pair: the site and the server are one project.

The folders inside `app` decide the addresses:

- `app/page.js` is the home page.
- `app/api/menu/route.js` answers `/api/menu`. The file must be named `route.js`, and the folder is the address.
- `"use client"` at the top of a file means it runs in the visitor's browser. Files without it run on the server, so only those can use your key.

Follow this next to the website's guides: open http://localhost:3000/guides?audience=developer&frontend=nextjs&backend=nextjs. The guide has the code to copy. This page says where it goes, how to run it and what you should see.

**What you end up with:**

```text
nextjs/
  site/
    .env                           your key and secret
    package.json                   the list of packages
    app/
      page.js                      the page
      layout.js                    around every page (leave it)
      components/ui/
        LocationPicker.jsx
        Menu.jsx
      api/
        locations/route.js
        menu/route.js
        webhook/route.js
      lib/
        webhookCheck.js
```

## JavaScript or TypeScript

The guide has both. Pick **TypeScript** on any code block that has the switch, and the others follow. Use one language for the whole test, and start with a new project, because the command that makes it is different too.

This page is written for JavaScript. With TypeScript, these names are different:

| JavaScript | TypeScript |
| --- | --- |
| `page.js` | `page.tsx` |
| `layout.js` | `layout.tsx` |
| `LocationPicker.jsx` | `LocationPicker.tsx` |
| `Menu.jsx` | `Menu.tsx` |
| `route.js` | `route.ts` |
| `webhookCheck.js` | `webhookCheck.ts` |

Leave `tsconfig.json` as it is. Everything else is the same.

To check your types, run `npm run build` in `site`. It should finish without errors.

## Set up your workspace

Pick one of the two.

### In a container

You don't install anything except Docker. The [README](README.md#containers) explains how this works.

1. On your computer, open a terminal in the repo's folder and start the containers:

   ```bash
   cd apps/platform/docs/framework-walkthroughs/containers
   docker compose up -d node
   ```

2. Go inside the `node` container:

   ```bash
   docker compose exec node bash
   ```

   The start of the line changes, which means your commands now run in the container.

3. Make a folder for this test and go into it:

   ```bash
   mkdir nextjs
   cd nextjs
   ```

4. Open the same folder in VS Code: press `F1`, pick **Dev Containers: Attach to Running Container**, pick `guide-tests-node-1`, then open the folder `/work/nextjs`.

A container runs Linux. If the guide lets you pick your system, pick **macOS / Linux**.

### On your computer

You need **Node 20.9 or newer**. Check it:

```bash
node --version
```

If the command isn't found or the number is too low, install it from [nodejs.org](https://nodejs.org), or use the container.

Make an empty folder for this test **outside** the platform's repo, open it in VS Code, and open a terminal there. Stop the containers first (`docker compose down`), because both use the same ports.

## 1. Create Your App

### Create your app

**Where:** a terminal in your `nextjs` folder

Run the guide's command. If it asks to install `create-next-app`, answer `y`. A message about git not knowing your email is harmless.

**Check:** `ls site` shows `app` and `package.json`.

### Start your app

**Where:** the same terminal

Run the guide's commands.

**Check:** the guide says http://localhost:3000, but the platform already uses 3000 here. The terminal says it uses **3001** instead, so your site is at http://localhost:3001. You see the Next.js welcome page.

Leave this terminal open. To stop the site, press `Ctrl+C` in it. Next.js notices changes by itself, also in `.env`.

## 2. Getting Started

### Get added to a business

**Where:** the platform, http://localhost:3000

Sign in. If you own the test business, you already have access and can skip this. Otherwise the owner opens **Members** and adds you with the **Developer** access level.

**Check:** the business shows in your list at http://localhost:3000/businesses.

### Create an API key

**Where:** the platform, then `site/.env`

1. Open the business, then **API Keys**, then **Create API Key**.
2. Give it a name, such as `nextjs test`, and create it.
3. Copy the key right away. It's only shown once.
4. Make a file named `.env` in the `site` folder and add this line:

   ```bash
   BUSINESS_PLATFORM_API_KEY=bp_your_api_key
   ```

5. Replace `bp_your_api_key` with your key. Don't add spaces around the `=`.

`.env` is a plain text file for secrets. The name starts with a dot and has nothing after it, so `.env.txt` won't work. Never commit it.

### Add allowed origins

Skip this. It's only for sites that call our API straight from the browser, and yours calls it from your server.

### Set up your server

**Where:** a new file, `site/app/api/locations/route.js`

Make the folders `api` and `locations` inside `app`, then the file, and paste the guide's code.

**Check:** http://localhost:3001/api/locations shows your locations as text.

## 3. Working with Locations

### Let visitors pick a location

**Where:** a new file, `site/app/components/ui/LocationPicker.jsx`

Make the folders `components` and `ui` inside `app`, then the file, and paste the guide's code.

### Use it in your page

**Where:** `site/app/page.js`

Delete everything in the file and paste the guide's code.

**Check:** http://localhost:3001 shows a list named "Choose a location" with your locations.

### Send x-location-id

Nothing to do yet. It explains that a menu belongs to one location, so our API needs to know which one. You send it in "Get the menu from your server" below.

### Handle inactive locations

**Try it:** open one of the test business's locations in the dashboard and turn it off in its settings. Refresh your site (wait 10 seconds first if you already added caching), and the location is gone from the list. Turn it back on when you're done.

## 4. Showing the Menu

### Know the shape

Nothing to do. It describes the menu you're about to get: categories, each with items and subcategories.

### Get the menu from your server

**Where:** a new file, `site/app/api/menu/route.js`

Make the folder `menu` inside `app/api`, then the file, and paste the guide's code.

**Check:** open `http://localhost:3001/api/menu?locationId=YOUR_LOCATION_ID`, with an ID from `/api/locations`. You see the menu as text.

### Load the menu

**Where:** a new file, `site/app/components/ui/Menu.jsx`, then `site/app/page.js`

1. Make `Menu.jsx` next to `LocationPicker.jsx` and paste the first block.
2. The second block shows the whole `page.js` with two numbered changes. Add those two, or replace the whole file with the block:
   - **1:** the `import` line goes at the top, with the other imports.
   - **2:** the `<Menu ... />` line goes right below `<LocationPicker ... />`.

**Check:** pick a location. Its categories and items show below the list.

### Items vs Options

Nothing to do. These next steps explain the data, for when you build a real menu page. To see the data itself, open `http://localhost:3001/api/menu?locationId=YOUR_LOCATION_ID` in your browser. The location IDs are in `http://localhost:3001/api/locations`.

### How Add-ons Work

Nothing to do. In the data, look for `addOnGroups` on an item that has add-ons.

### Show what's sold out

Nothing to do. In the data, look for `isAvailable`. It's `false` when something is sold out.

### Don't store image links to storage

Nothing to do. Image links in the data stop working after 1 hour.

### Downloading Business JSON

Optional. It's a button in the workspace's **API Reference** page that downloads the same data as a file.

### Fetch one category or item

Nothing to do. It names two more addresses our API has.

### Fetching other data

Nothing to do. The Documentation page lists every address our API has.

## 5. Managing API Keys

All of this is in the dashboard, not in your code.

### Edit a key

**Try it:** open **API Keys**, select your key, change its name and save. Your site keeps working.

### Disable a key

**Try it:** turn off **API Key Active** and save. Refresh your site: the locations stop loading, and `http://localhost:3001/api/locations` shows an error. Turn it back on.

### Replace a leaked key

**Try it:** create a second key, put it in `.env` in place of the old one, then wait for the terminal to say it reloaded. Your site still works.

### Delete a key

**Try it:** delete the old key. Your site still works, because it uses the new one.

## 6. Caching (Recommended)

### Cache the menu for 10 seconds

**Where:** `site/app/api/menu/route.js`

Add the `next: { revalidate: 10 }` line below the `headers` part, or replace the whole file with the guide's code.

### Choose how long to cache it

Nothing to do. Keep 10 seconds for now.

### When changes show up

**Try it.** 10 seconds is short, so get ready first:

1. In one tab, open an item in the dashboard and type a new name. Don't save yet.
2. In another tab, open your site and pick the location. The menu is now in your cache.
3. Save the item, go straight back to your site, refresh and pick the location again.

**Check:** you still see the **old** name. Wait 10 seconds and do it again: now you see the **new** name. That's the cache working.

### We cache too!

Nothing to do. Every call your server makes to us counts toward the plan's limit, even when we answer from our own cache. Your cache is what lowers the number of calls. If you see a `429` error, you made too many calls in a minute, so wait a minute.

## 7. Webhooks

Until now a change takes up to 10 seconds to show. Here you raise the cache to 5 minutes, and our platform tells your server when to clear it.

### What a webhook does

Nothing to do. In short: the owner saves a change, we send your server a message, and your server empties its cache.

### Does your site have a server?

Yes, Next.js is your server.

### Create a webhook

**Where:** the platform

1. Open **API Keys**, then **Create Webhook**. The free plan allows one webhook, so delete the one from your last test first.
2. Name it `nextjs test`.
3. Enter this address: `http://localhost:3001/api/webhook`

An `http://localhost` address only works while the platform runs on your own computer. A live site needs a public `https://` address.

### Save the secret

**Where:** `site/.env`

Copy the secret and add it on its own line below your API key. Copy all of it, including the `whsec_` at the start. It's only shown once.

```bash
WEBHOOK_SECRET=whsec_your_secret
```

### Cache and tag the responses

**Where:** `site/app/api/menu/route.js` and `site/app/api/locations/route.js`

In the menu, replace the `next: { revalidate: 10 }` line with the guide's `next` line. In the locations, add the same line below the `headers` part.

### Add the check

**Where:** a new file, `site/app/lib/webhookCheck.js`

Make the folder `lib` inside `app`, then the file, and paste the guide's code.

### Receive the message

**Where:** a new file, `site/app/api/webhook/route.js`

Make the folder `webhook` inside `app/api`, then the file, and paste the guide's code.

The folder must be named `webhook`, because the address you entered in step 3 of [Create a webhook](#create-a-webhook) ends in `/api/webhook`: `http://localhost:3001/api/webhook`.

### Send a test

The guide says to put your site online first. On your own computer you don't need to.

1. Check that your site is still running, so it reads the new secret and code.
2. In the dashboard, open the webhook and select **Send Test**.

**Check:** you see **Test delivered**.

Now the real test:

1. Open your site and pick the location.
2. Rename an item in the dashboard and save.
3. Refresh your site and pick the location again.

**Check:** the **new** name shows right away, although the cache now lasts 5 minutes.

To be sure the webhook did that, turn the webhook off in its settings and save. Pick the location on your site, rename the item again, and refresh. This time the **old** name stays. Turn the webhook back on when you're done.

Last, check that it refuses strangers. Change one letter of `WEBHOOK_SECRET` in `.env`, wait for the terminal to say it reloaded, and select **Send Test** again. It must fail with **401**. Put the right secret back and wait for the terminal to say it reloaded.

### Replace a leaked secret

**Try it:** open the webhook and select **Replace Secret**. Select **Send Test** before you change anything: it still works, because the old secret is good for 24 hours. Then put the new secret in `.env`, wait for the terminal to say it reloaded, and test again.

## What the finished file looks like

`page.js`:

```jsx
"use client";

import { useState } from "react";
import LocationPicker from "./components/ui/LocationPicker";
import Menu from "./components/ui/Menu";

export default function Page() {
  const [selectedLocationId, setSelectedLocationId] = useState("");

  return (
    <main>
      <LocationPicker
        selectedLocationId={selectedLocationId}
        setSelectedLocationId={setSelectedLocationId}
      />
      {selectedLocationId && <Menu selectedLocationId={selectedLocationId} />}
    </main>
  );
}
```

## Running it again later

```bash
cd apps/platform/docs/framework-walkthroughs/containers
docker compose up -d node
docker compose exec node bash
cd nextjs/site
npm run dev
```

On your computer, only the last line is needed, in the `site` folder.

## If something goes wrong

| What you see | Why, and what to do |
| --- | --- |
| `{"error":"Unauthorized"}` with a 401 | Your API key is missing, wrong or turned off. Check `.env`, then restart your server. |
| `Module not found` | A file or folder has a different name than in the `import` line. |
| 404 for `/api/menu` | The file must be `app/api/menu/route.js`. Check the folder names. |
| Your site opens at 3000 and the platform doesn't | You started your site first. Stop both, start the platform, then your site. |
| A change still shows late with the webhook | Check that `next: { revalidate: 300, tags: ["business-platform"] }` is in both routes, and that the tag is spelled the same in the webhook route. |
| The port is already in use | Another server still has it. In a container, run `docker compose restart node` to stop everything in it. On your computer, find the terminal it runs in and press `Ctrl+C`. |
| `502 Bad Gateway` in the browser | Your app isn't running in the container, or it's on another port. Start it again and read its terminal. |
| The server can't reach `localhost:3000` | The platform isn't running on your computer. Start it with `npm run dev:platform`. |
| Send Test fails with 401 | The secret in `.env` is wrong, or you didn't restart after saving it. In a container, also check the clock: see [the README](README.md#if-something-goes-wrong). |
| A 429 error | Too many calls in a minute. Wait a minute. |
