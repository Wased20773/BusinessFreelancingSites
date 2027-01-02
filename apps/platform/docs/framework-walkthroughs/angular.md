---
title: Angular Walkthrough
code-path:
  - /platform/src/data/guides.ts
  - /platform/src/data/frontends.ts
  - /platform/docs/framework-walkthroughs/containers

last-verified: 2026-12-30
status: in-progress
---

# Angular Walkthrough

Angular is Google's framework for building pages. It uses TypeScript, so files end in `.ts`. Each **component** is a class with a `@Component({...})` part above it:

- `selector`: the name you use as an HTML tag, such as `<app-menu>`.
- `template`: the HTML.
- `imports`: the other components this one uses. If you forget one, its tag doesn't work.

A few words you'll meet: a `signal` is a value that updates the page when it changes, and you read it with `()` after its name, like `menu()`. `@for` and `@if` repeat or hide HTML.

This is only the site. It needs a server, so follow it together with one [server walkthrough](README.md#pick-a-pair). For your first try, pick [Express](express.md).

Open http://localhost:3000/guides?audience=developer&frontend=angular&backend=express and keep it next to this page. The guide has the code to copy. This page says where it goes, how to run it and what you should see. The guide mixes the site's steps with the server's. Here you find the site's steps, in the same order, with a note where the server's come in between.

**What you end up with:**

```text
express/                    (or your server's name)
  server/                   see the server's walkthrough
  site/
    package.json            the list of packages
    angular.json            Angular's settings (leave it)
    proxy.conf.json         you make this one
    src/
      main.ts               starts Angular (leave it)
      app/
        app.ts              the page
        app.css             the page's styles
        app.html            from the starter, not used after step 3
        app.spec.ts         a starter test, not used here
        location-picker.ts  you make this one
        menu.ts             you make this one
```

## Set up your workspace

Do **Set up your workspace** in your server's walkthrough first. Your site goes in the same folder, next to `server`.

You need **two terminals**: one for the server, and one for the site.

### In a container

The site always runs in the `node` container, whatever your server is written in. In your second terminal, on your computer:

```bash
cd apps/platform/docs/framework-walkthroughs/containers
docker compose exec node bash
cd express
```

Use your server's folder name instead of `express`.

### On your computer

You need **Node 24.15 or newer**. Check it with `node --version`, and install it from [nodejs.org](https://nodejs.org) if the number is too low. Then open a second terminal in the folder that has `server` in it.

## 1. Create Your App

### Create your app

**Where:** the site's terminal, in the folder that has (or will have) `server` in it

Run the guide's command. If it asks to install `@angular/cli`, answer `y`. It takes a minute or two. A message about git not knowing your email is harmless.

If Angular says your Node version is too old, use the container. It has a new enough one.

**Check:** `ls site` shows `angular.json`, `package.json` and `src`.

### Start your app

**Where:** the same terminal

Run the guide's commands. If it asks to share usage data, answer `N`.

**Check:** http://localhost:4200 shows "Hello, site".

Leave this terminal open. To stop the site, press `Ctrl+C` in it.

> **Now do the server's steps** in your server's walkthrough: the rest of **Create Your App**, and **Getting Started** up to the site step.

## 2. Getting Started

### Connect your site to your server

**Where:** a new file, `site/proxy.conf.json`, next to `package.json`

Your page is at port 4200 and your server is at another one. This file makes the site pass every address that starts with `/api` on to your server, so your page can just ask for `/api/menu`.

1. Make the file and paste the guide's first block. The number after `localhost:` must be your server's:

| Your server | Address for `target` or `proxy` |
| --- | --- |
| Express | `http://localhost:4000` |
| Flask, ASP.NET Core | `http://localhost:5001` |
| FastAPI, Django, Laravel | `http://localhost:8000` |
| Spring Boot | `http://localhost:8080` |

   Pick your server in the guide's selector and the code already has the right one.

2. Stop the site with `Ctrl+C`.
3. In `site`, start it with this command. **Use it from now on instead of `npm start`:**

   ```bash
   npx ng serve --proxy-config proxy.conf.json
   ```

It notices changes in your components by itself. After a change to `proxy.conf.json`, stop it and start it again.


**Check:** with your server running, open http://localhost:4200/api/locations. You see the same text as at your server's own address. If you see an error, your server isn't running or the port is wrong.

## 3. Working with Locations

### Let visitors pick a location

**Where:** a new file, `site/src/app/location-picker.ts`

Make the file next to `app.ts` and paste the guide's code. `ngOnInit` runs the loading once, when the page opens.


### Use it in your page

**Where:** `site/src/app/app.ts`

Delete everything in the file and paste the guide's code. The starter page is gone after this, which is right. `app.html` is still there, but nothing uses it now. `app.css` is for the page's styles.


**Check:** http://localhost:4200 shows a list named "Choose a location" with your locations.

> **Now go back to the server's walkthrough** for the rest of **Working with Locations**, and **Showing the Menu** up to the site step.

## 4. Showing the Menu

### Load the menu

**Where:** a new file, `site/src/app/menu.ts`, then `site/src/app/app.ts`

1. Make `menu.ts` next to `app.ts` and paste the first block.
2. The second block shows the whole `app.ts` with three numbered changes. Add those three, or replace the whole file with the block:
   - **1:** the `import` line goes at the top, with the other imports.
   - **2:** add `Menu` to the line that starts with `imports:`.
   - **3:** the `@if` lines go inside the `template`, right below `<app-location-picker ... />`.


**Check:** pick a location. Its categories and items show below the list. Pick another one, and the menu changes.

> **Go back to the server's walkthrough** for everything else. Managing API Keys, Caching and Webhooks change nothing in your site.

## What the finished file looks like

`app.ts`:

```ts
import { Component, signal } from "@angular/core";
import { LocationPicker } from "./location-picker";
import { Menu } from "./menu";

@Component({
  selector: "app-root",
  imports: [LocationPicker, Menu],
  styleUrl: "./app.css",
  template: `
    <main>
      <app-location-picker [(selectedLocationId)]="selectedLocationId" />
      @if (selectedLocationId()) {
        <app-menu [selectedLocationId]="selectedLocationId()" />
      }
    </main>
  `,
})
export class App {
  selectedLocationId = signal("");
}
```

## Running it again later

Start your server first, then:

```bash
cd apps/platform/docs/framework-walkthroughs/containers
docker compose exec node bash
cd express/site
npx ng serve --proxy-config proxy.conf.json
```

On your computer, only the last line is needed, in the `site` folder.

## If something goes wrong

| What you see | Why, and what to do |
| --- | --- |
| `'app-menu' is not a known element` | Add `Menu` to `imports` inside `@Component`, not only at the top of the file. |
| The page loads, but the list is empty and `/api/locations` shows your page | You started it with `npm start`. Use the longer command. |
| `The Angular CLI requires a minimum Node.js version` | Your Node is too old. Use the container. |
| The list is empty | Press `F12` in the browser and open **Console**. A 401 means your API key, and a 500 or 502 means your server isn't running. |
| The port is already in use | Another site still runs. In a container, run `docker compose restart node`, then start this one again. If your server is Express, start that again too. |
| `502 Bad Gateway` | The site isn't running in the container. |
| Changes in a file don't show | Check that you saved the file, and that it's the one in `/work`, not a copy on your computer. |
