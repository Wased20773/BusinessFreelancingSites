---
title: Express Walkthrough
code-path:
  - /platform/src/data/guides.ts
  - /platform/src/data/backends.ts
  - /platform/docs/framework-walkthroughs/containers

last-verified: 2026-12-30
status: in-progress
---

# Express Walkthrough

Express is a small package that turns a JavaScript file into a web server. The whole server is one file, `server.mjs`, and Node runs it.

Follow this next to the website's guides: open http://localhost:3000/guides?audience=developer&backend=express and pick your site's framework. The guide has the code to copy. This page says where it goes, how to run it and what you should see.

**What you end up with:**

```text
express/
  site/            your site (not needed for Plain HTML)
  server/
    .env           your key and secret
    package.json   the list of packages (npm makes it)
    node_modules/  the packages (never edit this)
    server.mjs     your whole server (server.mts in TypeScript)
    tsconfig.json  only for TypeScript
    public/        your page, only for Plain HTML
```

## JavaScript or TypeScript

The guide has both. Pick **TypeScript** on any code block that has the switch, and the others follow. Use one language for the whole test.

These pages are written for JavaScript. With TypeScript, three things are different:

| | JavaScript | TypeScript |
| --- | --- | --- |
| Your server's file | `server.mjs` | `server.mts` |
| Start it | `node server.mjs` | `node server.mts` |
| Extra step | none | [Set up TypeScript](#set-up-typescript) |

So wherever a step says `server.mjs`, use `server.mts`. Everything else is the same.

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
   mkdir express
   cd express
   ```

4. Open the same folder in VS Code: press `F1`, pick **Dev Containers: Attach to Running Container**, pick `guide-tests-node-1`, then open the folder `/work/express`.

A container runs Linux. If the guide lets you pick your system, pick **macOS / Linux**.

### On your computer

You need **Node 20 or newer (22.18 for TypeScript)**. Check it:

```bash
node --version
```

If the command isn't found or the number is too low, install it from [nodejs.org](https://nodejs.org), or use the container.

Make an empty folder for this test **outside** the platform's repo, open it in VS Code, and open a terminal there. Stop the containers first (`docker compose down`), because both use the same ports.

## 1. Create Your App

> **Site steps:** the guide starts with **Create your app** and **Start your app**. Do them in your [site's walkthrough](README.md#pick-a-pair), then come back. If your site is Plain HTML, there's nothing to create.

### Create your server

**Where:** a terminal in your `express` folder

Run the guide's commands. `mkdir server` makes the folder and `cd server` goes into it. Stay in this folder for every server command from now on.

### Install the packages

**Where:** the same terminal, in `server`

Run the guide's command. npm makes `package.json` and `node_modules`.

**Check:** `ls` shows `node_modules`, `package.json` and `package-lock.json`.

## 2. Getting Started

### Get added to a business

**Where:** the platform, http://localhost:3000

Sign in. If you own the test business, you already have access and can skip this. Otherwise the owner opens **Members** and adds you with the **Developer** access level.

**Check:** the business shows in your list at http://localhost:3000/businesses.

### Create an API key

**Where:** the platform, then `server/.env`

1. Open the business, then **API Keys**, then **Create API Key**.
2. Give it a name, such as `express test`, and create it.
3. Copy the key right away. It's only shown once.
4. Make a file named `.env` in the `server` folder and add this line:

   ```bash
   BUSINESS_PLATFORM_API_KEY=bp_your_api_key
   ```

5. Replace `bp_your_api_key` with your key. Don't add spaces around the `=`.

`.env` is a plain text file for secrets. The name starts with a dot and has nothing after it, so `.env.txt` won't work. Never commit it.

### Add allowed origins

Skip this. It's only for sites that call our API straight from the browser, and yours calls it from your server.

> **Plain HTML:** the guide shows **Serve your page** first, then **Get the locations from your server**. Do those two below and skip the steps marked "not for Plain HTML".

### Serve your page

Only for Plain HTML. **Where:** a new folder `server/public`, and a new file, `server/server.mjs`

1. Make the folder `public` inside `server`, and `index.html` inside `public`. Paste the guide's page.
2. Make `server.mjs` in `server` and paste the guide's code. The ending `.mjs` matters: it lets Node use `import`.

Nothing to run yet. You start the server in the next step.

### Get the locations from your server

Only for Plain HTML. **Where:** `server/server.mjs`

1. Paste the guide's code right above `app.listen`.
2. In the terminal, in `server`, run:

   ```bash
   node server.mjs
   ```

**Check:** the terminal says `Server running at http://localhost:4000`. http://localhost:4000 shows an empty page with the tab title "My site", and http://localhost:4000/api/locations shows your locations as text.

Leave this terminal open. To stop the server, select its terminal and press `Ctrl+C`.

**After every change to `server.mjs` or `.env`,** stop the server and run `node server.mjs` again. Express doesn't notice changes by itself.

### Set up your server

Not for Plain HTML. **Where:** a new file, `server/server.mjs`

1. Make the file and paste the guide's code. The ending `.mjs` matters: it lets Node use `import`.
2. In the terminal, in `server`, run:

   ```bash
   node server.mjs
   ```

**Check:** the terminal says `Server running at http://localhost:4000`. Open http://localhost:4000/api/locations and you see your locations as text.

Leave this terminal open. To stop the server, select its terminal and press `Ctrl+C`.

**After every change to `server.mjs` or `.env`,** stop the server and run `node server.mjs` again. Express doesn't notice changes by itself.

### Set up TypeScript

Only for TypeScript. In the guide, this is part of the step that starts your server: two extra blocks that show when you pick TypeScript.

**Where:** the terminal, in `server`, then a new file, `server/tsconfig.json`

1. Stop the server, then run the guide's `npm install -D` command. It adds TypeScript and the types for Express and Node.
2. Make `tsconfig.json` in the `server` folder, next to `server.mts`, and paste the guide's code. Your site may have its own `tsconfig.json`. Leave that one alone.
3. Check your types:

   ```bash
   npx tsc
   ```

4. Start the server again with `node server.mts`.

**Check:** `npx tsc` prints nothing, which means there are no type errors.

Node runs `server.mts` without checking the types, so the server can start even when a type is wrong. Run `npx tsc` again at the end of each guide that changes `server.mts`: **Showing the Menu**, **Caching** and **Webhooks**. It must print nothing each time.

> **Site step:** if your site is React, Vue, Svelte or Angular, the guide shows **Connect your site to your server** here. Do it in your site's walkthrough, then come back.

## 3. Working with Locations

> **Site steps:** add the location picker with your [site's walkthrough](README.md#pick-a-pair), then come back.

### Send x-location-id

Nothing to do yet. It explains that a menu belongs to one location, so our API needs to know which one. You send it in "Get the menu from your server" below.

### Handle inactive locations

**Try it:** open one of the test business's locations in the dashboard and turn it off in its settings. Refresh your site (wait 10 seconds first if you already added caching), and the location is gone from the list. Turn it back on when you're done.

## 4. Showing the Menu

### Know the shape

Nothing to do. It describes the menu you're about to get: categories, each with items and subcategories.

### Get the menu from your server

**Where:** `server/server.mjs`

Paste the guide's code between the end of the locations route and `app.listen`. Restart the server.

**Check:** open `http://localhost:4000/api/menu?locationId=YOUR_LOCATION_ID`, with an ID from `/api/locations`. You see the menu as text.

> **Site steps:** show the menu with your site's walkthrough, then come back.

**Check:** pick a location on your site. Its categories and items show below the picker.

### Items vs Options

Nothing to do. These next steps explain the data, for when you build a real menu page. To see the data itself, open `http://localhost:4000/api/menu?locationId=YOUR_LOCATION_ID` in your browser. The location IDs are in `http://localhost:4000/api/locations`.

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

**Try it:** turn off **API Key Active** and save. Refresh your site: the locations stop loading, and `http://localhost:4000/api/locations` shows an error. Turn it back on.

### Replace a leaked key

**Try it:** create a second key, put it in `.env` in place of the old one, then restart the server. Your site still works.

### Delete a key

**Try it:** delete the old key. Your site still works, because it uses the new one.

## 6. Caching (Recommended)

### Install lru-cache

**Where:** the terminal, in `server`

Stop the server first, then run the guide's command.

### Create a cache

**Where:** `server/server.mjs`

- Put the `import` line at the top, with the other imports.
- Put the `const cache` line below `const app = express();`.

### Use it in your proxies

**Where:** `server/server.mjs`

Delete both old routes, `app.get("/api/locations"...` and `app.get("/api/menu"...`, and paste the guide's two in their place. Restart the server.

**Check:** refresh your site a few times quickly. The terminal prints `GET /api/business/locations` once, not every time.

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

Yes, Express is your server.

### Create a webhook

**Where:** the platform

1. Open **API Keys**, then **Create Webhook**. The free plan allows one webhook, so delete the one from your last test first.
2. Name it `express test`.
3. Enter this address: `http://localhost:4000/api/webhook`

An `http://localhost` address only works while the platform runs on your own computer. A live site needs a public `https://` address.

### Save the secret

**Where:** `server/.env`

Copy the secret and add it on its own line below your API key. Copy all of it, including the `whsec_` at the start. It's only shown once.

```bash
WEBHOOK_SECRET=whsec_your_secret
```

### Cache for longer

**Where:** `server/server.mjs`

Replace the `const cache` line. Don't keep both, or Node says `cache` was already declared.

### Add the check

**Where:** `server/server.mjs`

- Put the `import` line at the top, with the other imports.
- Put the function above your two routes.

### Receive the message

**Where:** `server/server.mjs`

Paste it right above `app.listen`.

The route must be `/api/webhook`, because that's the end of the address you entered in step 3 of [Create a webhook](#create-a-webhook): `http://localhost:4000/api/webhook`.

### Send a test

The guide says to put your site online first. On your own computer you don't need to.

1. Restart the server, so it reads the new secret and code.
2. In the dashboard, open the webhook and select **Send Test**.

**Check:** you see **Test delivered**.

Now the real test:

1. Open your site and pick the location.
2. Rename an item in the dashboard and save.
3. Refresh your site and pick the location again.

**Check:** the **new** name shows right away, although the cache now lasts 5 minutes.

To be sure the webhook did that, turn the webhook off in its settings and save. Pick the location on your site, rename the item again, and refresh. This time the **old** name stays. Turn the webhook back on when you're done.

Last, check that it refuses strangers. Change one letter of `WEBHOOK_SECRET` in `.env`, restart the server, and select **Send Test** again. It must fail with **401**. Put the right secret back and restart the server.

### Replace a leaked secret

**Try it:** open the webhook and select **Replace Secret**. Select **Send Test** before you change anything: it still works, because the old secret is good for 24 hours. Then put the new secret in `.env`, restart the server, and test again.

## What the finished file looks like

From top to bottom, `server.mjs` (or `server.mts`) has:

```text
import "dotenv/config"            always first
import ... (express, lru-cache, node:crypto)
const app = express()
app.use(express.static("public")) only for Plain HTML
const cache = ...                 5 minutes
function isFromPlatform
app.get("/api/locations")
app.get("/api/menu")
app.post("/api/webhook")
app.listen(4000)                  always last
```

## Running it again later

```bash
cd apps/platform/docs/framework-walkthroughs/containers
docker compose up -d node
docker compose exec node bash
cd express/server
node server.mjs
```

With TypeScript, the last line is `node server.mts`.

On your computer, only the last two lines are needed.

## If something goes wrong

| What you see | Why, and what to do |
| --- | --- |
| `{"error":"Unauthorized"}` with a 401 | Your API key is missing, wrong or turned off. Check `.env`, then restart your server. |
| `Cannot find package` | You skipped an `npm install`, or ran it in another folder. Run it in `server`. |
| `Cannot use import statement outside a module` | The file is named `server.js`. Rename it to `server.mjs`. |
| `Unknown file extension ".mts"` | Your Node is too old to run TypeScript. You need 22.18 or newer. |
| `npx tsc` says `This is not the tsc command you are looking for` | TypeScript isn't installed in this folder. Run the guide's `npm install -D` command in `server`. |
| `npx tsc` prints a long help text | It can't find `tsconfig.json`. Put the file in `server`, and run the command there. |
| `npx tsc` shows errors about `req`, `res` or `cache` | You may have pasted the JavaScript version. Pick TypeScript in the guide and copy that block again. |
| `Cannot GET /api/menu` | The server is still running the old code. Restart it. |
| The port is already in use | Another server still has it. In a container, run `docker compose restart node` to stop everything in it. On your computer, find the terminal it runs in and press `Ctrl+C`. |
| `502 Bad Gateway` in the browser | Your app isn't running in the container, or it's on another port. Start it again and read its terminal. |
| The server can't reach `localhost:3000` | The platform isn't running on your computer. Start it with `npm run dev:platform`. |
| Send Test fails with 401 | The secret in `.env` is wrong, or you didn't restart after saving it. In a container, also check the clock: see [the README](README.md#if-something-goes-wrong). |
| A 429 error | Too many calls in a minute. Wait a minute. |
