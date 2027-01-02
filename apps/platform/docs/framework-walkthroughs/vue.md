---
title: Vue Walkthrough
code-path:
  - /platform/src/data/guides.ts
  - /platform/src/data/frontends.ts
  - /platform/docs/framework-walkthroughs/containers

last-verified: 2026-12-30
status: in-progress
---

# Vue Walkthrough

Vue is a JavaScript framework for building pages out of **components**. Each component is one `.vue` file with two parts:

- `<script setup>`: the JavaScript. In TypeScript it's `<script setup lang="ts">`.
- `<template>`: the HTML. `{{ }}` shows a value in it.

A few words you'll meet: `ref` is a value that updates the page when it changes, `v-for` repeats an element, `v-if` shows it only when something is true, and `v-model` ties a value to a form field in both directions. Vite is the tool that runs it while you build.

This is only the site. It needs a server, so follow it together with one [server walkthrough](README.md#pick-a-pair). For your first try, pick [Express](express.md).

Open http://localhost:3000/guides?audience=developer&frontend=vue&backend=express and keep it next to this page. The guide has the code to copy. This page says where it goes, how to run it and what you should see. The guide mixes the site's steps with the server's. Here you find the site's steps, in the same order, with a note where the server's come in between.

**What you end up with:**

```text
express/                (or your server's name)
  server/               see the server's walkthrough
  site/
    package.json        the list of packages
    vite.config.js      Vite's settings
    index.html          the page Vue fills (leave it)
    src/
      main.js           starts Vue (leave it)
      App.vue           the page
      components/
        HelloWorld.vue  from the starter, you can delete it after step 3
        LocationPicker.vue
        Menu.vue
```

## JavaScript or TypeScript

The guide has both. Pick **TypeScript** on any code block that has the switch, and the others follow. Use one language for the whole test, and start with a new project, because the command that makes it is different too.

This page is written for JavaScript. With TypeScript, these names are different:

| JavaScript | TypeScript |
| --- | --- |
| `vite.config.js` | `vite.config.ts` |
| `main.js` | `main.ts` |

The `.vue` files keep their names, and their first line gets `lang="ts"`. Leave the `tsconfig` files as they are. Everything else is the same.

To check your types, run `npm run build` in `site`. It should finish without errors.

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

You need **Node 22.12 or newer**. Check it with `node --version`, and install it from [nodejs.org](https://nodejs.org) if the number is too low. Then open a second terminal in the folder that has `server` in it.

## 1. Create Your App

### Create your app

**Where:** the site's terminal, in the folder that has (or will have) `server` in it

Run the guide's command. If it asks to install `create-vite`, answer `y`. It makes a folder named `site` with a small Vue project in it.

**Check:** `ls site` shows `package.json`, `vite.config.js` and `src`.

### Start your app

**Where:** the same terminal

Run the guide's three commands. `npm install` downloads the packages, and `npm run dev` starts the site.

**Check:** http://localhost:5173 shows the starter page with the Vite logo.

Leave this terminal open. To stop the site, press `Ctrl+C` in it. It notices changes by itself, so you don't restart it after an edit.

> **Now do the server's steps** in your server's walkthrough: the rest of **Create Your App**, and **Getting Started** up to the site step.

## 2. Getting Started

### Connect your site to your server

**Where:** `site/vite.config.js`

Your page is at port 5173 and your server is at another one. This file makes the site pass every address that starts with `/api` on to your server, so your page can just ask for `/api/menu`.

Delete everything in the file and paste the guide's code. The number after `localhost:` must be your server's:

| Your server | Address for `target` or `proxy` |
| --- | --- |
| Express | `http://localhost:4000` |
| Flask, ASP.NET Core | `http://localhost:5001` |
| FastAPI, Django, Laravel | `http://localhost:8000` |
| Spring Boot | `http://localhost:8080` |

Pick your server in the guide's selector and the code already has the right one.


**Check:** with your server running, open http://localhost:5173/api/locations. You see the same text as at your server's own address. If you see an error, your server isn't running or the port is wrong.

## 3. Working with Locations

### Let visitors pick a location

**Where:** a new file, `site/src/components/LocationPicker.vue`

The folder `components` is already there. Make the file in it and paste the guide's code, with both parts. `onMounted` runs the loading once, when the page opens.


### Use it in your page

**Where:** `site/src/App.vue`

Delete everything in the file and paste the guide's code. The starter page is gone after this, which is right.


**Check:** http://localhost:5173 shows a list named "Choose a location" with your locations.

> **Now go back to the server's walkthrough** for the rest of **Working with Locations**, and **Showing the Menu** up to the site step.

## 4. Showing the Menu

### Load the menu

**Where:** a new file, `site/src/components/Menu.vue`, then `site/src/App.vue`

1. Make `Menu.vue` next to `LocationPicker.vue` and paste the first block.
2. The second block shows the whole `App.vue` with two numbered changes. Add those two, or replace the whole file with the block:
   - **1:** the `import` line goes inside `<script setup>`, with the other imports.
   - **2:** the `<Menu ... />` line goes inside `<template>`, right below `<LocationPicker ... />`.


**Check:** pick a location. Its categories and items show below the list. Pick another one, and the menu changes.

> **Go back to the server's walkthrough** for everything else. Managing API Keys, Caching and Webhooks change nothing in your site.

## What the finished file looks like

`App.vue`:

```vue
<script setup>
import { ref } from "vue";
import LocationPicker from "./components/LocationPicker.vue";
import Menu from "./components/Menu.vue";

const selectedLocationId = ref("");
</script>

<template>
  <main>
    <LocationPicker v-model="selectedLocationId" />
    <Menu v-if="selectedLocationId" :selectedLocationId="selectedLocationId" />
  </main>
</template>
```

## Running it again later

Start your server first, then:

```bash
cd apps/platform/docs/framework-walkthroughs/containers
docker compose exec node bash
cd express/site
npm run dev
```

On your computer, only the last line is needed, in the `site` folder.

## If something goes wrong

| What you see | Why, and what to do |
| --- | --- |
| `Failed to resolve component: Menu` | The `import` line is missing in `<script setup>`. |
| The menu never shows | Keep the `:` in `:selectedLocationId`. Without it, Vue sends the word itself instead of the value. |
| The list is empty | Press `F12` in the browser and open **Console**. A 401 means your API key, and a 500 or 502 means your server isn't running. |
| The port is already in use | Another site still runs. In a container, run `docker compose restart node`, then start this one again. If your server is Express, start that again too. |
| `502 Bad Gateway` | The site isn't running in the container. |
| Changes in a file don't show | Check that you saved the file, and that it's the one in `/work`, not a copy on your computer. |
