---
title: Plain HTML Walkthrough
code-path:
  - /platform/src/data/guides.ts
  - /platform/src/data/frontends.ts
  - /platform/docs/framework-walkthroughs/containers

last-verified: 2026-12-30
status: in-progress
---

# Plain HTML Walkthrough

This is a site without any framework: one HTML file and two JavaScript files. There's nothing to install and nothing to build. Your server hands the files to the browser, so there's **one** terminal and **one** address.

It needs a server, so follow it together with one [server walkthrough](README.md#pick-a-pair). For your first try, pick [Express](express.md).

Open http://localhost:3000/guides?audience=developer&frontend=html&backend=express and keep it next to this page. The guide has the code to copy. This page says where it goes and what you should see. Here you find the site's steps, in the guide's order, with a note where the server's come in between.

**Where your files go.** The folder's name depends on your server:

| Your server | Folder for your files | Your site's address |
| --- | --- | --- |
| Express | `server/public` | http://localhost:4000 |
| Flask | `server/public` | http://localhost:5001 |
| FastAPI | `server/public` | http://localhost:8000 |
| Django | `server/public` | http://localhost:8000 |
| Spring Boot | `server/src/main/resources/static` | http://localhost:8080 |
| ASP.NET Core | `server/wwwroot` | http://localhost:5001 |
| Laravel | `server/public` | http://localhost:8000 |

**What you end up with** in that folder:

```text
index.html      the page
locations.js    fills the list of locations
menu.js         shows the menu
```

## Set up your workspace

Do **Set up your workspace** in your server's walkthrough. There's nothing extra for the site, in a container or on your computer.

## 1. Create Your App

Nothing to do for the site. Do the server's steps in its walkthrough.

## 2. Getting Started

Do the server's steps, including **Serve your page**. That step makes `index.html`.

## 3. Working with Locations

### Add the location picker

**Where:** `index.html`

Paste the guide's code between `<body>` and `</body>`, in place of the line `<!-- Your page goes here -->`.

The `<script>` line must stay below the `<select>`, because the script looks for it as soon as it runs.

Keep `autocomplete="off"`. Without it, Firefox keeps the picked location after a refresh, but the menu stays empty.

### Load the locations

**Where:** a new file, `locations.js`, next to `index.html`

Make the file and paste the guide's code. Refresh the page. If your server is Spring Boot, restart it first, because it only notices new files when it starts.

**Check:** the page shows a list named "Choose a location" with your locations.

> **Now go back to the server's walkthrough** for the rest of **Working with Locations**, and **Showing the Menu** up to the site step.

## 4. Showing the Menu

### Add a place for the menu

**Where:** `index.html`

The guide's block shows the whole `index.html` with two numbered changes. Add those two, or replace the whole file with the block:

- **1:** the `<section>` goes below the `<select>`.
- **2:** the `<script src="menu.js">` line goes below the `locations.js` one. The order matters, because `menu.js` uses the list that `locations.js` finds.

### Load the menu

**Where:** a new file, `menu.js`, next to `index.html`

Make the file and paste the guide's code. Refresh the page, and restart Spring Boot first if that's your server.

**Check:** pick a location. Its categories and items show below the list. Pick another one, and the menu changes.

> **Go back to the server's walkthrough** for everything else. Managing API Keys, Caching and Webhooks change nothing in your site.

## What the finished file looks like

`index.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>My site</title>
  </head>
  <body>
    <select id="location-picker" autocomplete="off">
      <option value="" disabled selected>Choose a location</option>
    </select>

    <section id="menu"></section>

    <!-- The rest of your application -->

    <script src="locations.js"></script>
    <script src="menu.js"></script>
  </body>
</html>
```

## Running it again later

Start your server. Its walkthrough has the commands.

## If something goes wrong

| What you see | Why, and what to do |
| --- | --- |
| The list stays empty | Press `F12` in the browser and open **Console**. A 404 for `locations.js` means the file is in the wrong folder. A 401 means your API key. |
| `Cannot read properties of null` | The `<script>` line is above the `<select>`. Move it below. |
| `locationPicker is not defined` in the console, and picking a location does nothing | `menu.js` is loaded before `locations.js`. Swap the two lines. |
| `Failed to fetch`, or the address starts with `file://` | You opened the file by double-clicking it. Open your server's address instead. |
| Old code still runs | The browser kept the old file. Refresh with `Ctrl+F5`. |
