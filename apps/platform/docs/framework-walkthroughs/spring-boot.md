---
title: Spring Boot Walkthrough
code-path:
  - /platform/src/data/guides.ts
  - /platform/src/data/backends.ts
  - /platform/docs/framework-walkthroughs/containers

last-verified: 2026-12-30
status: in-progress
---

# Spring Boot Walkthrough

Spring Boot is the most used framework for web servers in Java. A few words you'll meet:

- **Class:** Java code lives in classes. Each class goes in its own file, and the file has the same name as the class. `BusinessController` goes in `BusinessController.java`.
- **Package:** the folder a class is in, written with dots. `package com.example.server;` is the folder `com/example/server`. It must be the first line of every Java file here.
- **Annotation:** a line starting with `@`, such as `@GetMapping("/api/locations")`. It tells Spring what the code below it is for.
- **Maven:** Java's version of npm. `pom.xml` is its `package.json`, and `mvnw` is a small program in your project that runs it, so you don't install Maven.

Follow this next to the website's guides: open http://localhost:3000/guides?audience=developer&backend=spring and pick your site's framework. The guide has the code to copy. This page says where it goes, how to run it and what you should see.

**What you end up with:**

```text
spring-boot/
  site/                       your site (not needed for Plain HTML)
  server/
    .env                      your key and secret
    pom.xml                   the list of packages
    mvnw                      runs Maven
    target/                   what Java builds (never edit this)
    src/main/
      java/com/example/server/
        ServerApplication.java    starts the server ("your Application class")
        BusinessController.java   you make this one
        WebhookController.java    you make this one
      resources/
        application.properties    the settings
        static/                   your page, only for Plain HTML
```

## Set up your workspace

Pick one of the two.

### In a container

You don't install anything except Docker. The [README](README.md#containers) explains how this works.

1. On your computer, open a terminal in the repo's folder and start the containers:

   ```bash
   cd apps/platform/docs/framework-walkthroughs/containers
   docker compose up -d node java
   ```

2. Go inside the `java` container:

   ```bash
   docker compose exec java bash
   ```

   The start of the line changes, which means your commands now run in the container.

3. Make a folder for this test and go into it:

   ```bash
   mkdir spring-boot
   cd spring-boot
   ```

4. Open the same folder in VS Code: press `F1`, pick **Dev Containers: Attach to Running Container**, pick `guide-tests-node-1`, then open the folder `/work/spring-boot`.

The `node` container is there for editing files, and for your site if it's React, Vue, Svelte or Angular.

A container runs Linux. If the guide lets you pick your system, pick **macOS / Linux**.

**Use the container for this one.** On your own computer, Java's requests to `http://localhost:3000` fail, because Next.js in development closes the connection when Java asks for HTTP/2. The container takes that request out on the way. A live site isn't affected, because it calls an `https://` address.

### On your computer

You need **Java 17 or newer**. Check it:

```bash
java --version
```

If the command isn't found or the number is too low, install it from [adoptium.net](https://adoptium.net), or use the container.

Make an empty folder for this test **outside** the platform's repo, open it in VS Code, and open a terminal there. Stop the containers first (`docker compose down`), because both use the same ports.

The code will start, but calls to the local platform fail for the reason above.

## 1. Create Your App

> **Site steps:** the guide starts with **Create your app** and **Start your app**. Do them in your [site's walkthrough](README.md#pick-a-pair), then come back. If your site is Plain HTML, there's nothing to create.

### Create your server

**Where:** a terminal in your `spring-boot` folder

The guide gives a link to a website that makes the project as a zip file. In the container there's no browser and no unzip, so run this instead. It's the same website with the same choices:

```bash
curl -s "https://start.spring.io/starter.tgz?type=maven-project&language=java&javaVersion=17&groupId=com.example&artifactId=server&name=server&packageName=com.example.server&dependencies=web&baseDir=server" | tar -xz
cd server
```

`tar` may print many lines about an "unknown extended header" or a "time stamp in the future". They're harmless.

On your computer, open the guide's link, select **Generate**, and unzip the file into your `spring-boot` folder.

**Check:** `ls` shows `mvnw`, `pom.xml` and `src`.

## 2. Getting Started

### Get added to a business

**Where:** the platform, http://localhost:3000

Sign in. If you own the test business, you already have access and can skip this. Otherwise the owner opens **Members** and adds you with the **Developer** access level.

**Check:** the business shows in your list at http://localhost:3000/businesses.

### Create an API key

**Where:** the platform, then `server/.env`

1. Open the business, then **API Keys**, then **Create API Key**.
2. Give it a name, such as `spring-boot test`, and create it.
3. Copy the key right away. It's only shown once.
4. Make a file named `.env` in the `server` folder and add this line:

   ```bash
   BUSINESS_PLATFORM_API_KEY=bp_your_api_key
   ```

5. Replace `bp_your_api_key` with your key. Don't add spaces around the `=`.

`.env` is a plain text file for secrets. The name starts with a dot and has nothing after it, so `.env.txt` won't work. Never commit it.

### Add allowed origins

Skip this. It's only for sites that call our API straight from the browser, and yours calls it from your server.

### Serve your page

Only for Plain HTML. **Where:** `server/src/main/resources/static`

1. If the folder `static` isn't there, make it.
2. Make `index.html` inside it and paste the guide's page.

Nothing to run yet. You start the server two steps below. After that, http://localhost:8080 shows an empty page with the tab title "My site".

### Load your env file

**Where:** `server/src/main/resources/application.properties`

The file has one line. Keep it, and add the guide's line below it.

### Set up your server

For Plain HTML, the guide calls this step **Get the locations from your server**.

**Where:** a new file, `server/src/main/java/com/example/server/BusinessController.java`

1. Make the file next to `ServerApplication.java`.
2. Paste the guide's code. Its first line must match the first line of `ServerApplication.java`:

   ```java
   package com.example.server;
   ```

3. In the terminal, in `server`, run:

   ```bash
   ./mvnw spring-boot:run
   ```

The first start downloads many packages and can take a few minutes. Later ones are fast.

**Check:** one of the last lines says `Started ServerApplication`. Open http://localhost:8080/api/locations and you see your locations as text. The terminal prints `GET /api/business/locations`.

Leave this terminal open. To stop the server, select its terminal and press `Ctrl+C`.

**After every change,** even to an HTML file or `.env`, stop the server and run the command again. Java has to build your code first, so it doesn't notice changes by itself.

> **Site step:** if your site is React, Vue, Svelte or Angular, the guide shows **Connect your site to your server** here. Do it in your site's walkthrough, then come back.

## 3. Working with Locations

> **Site steps:** add the location picker with your [site's walkthrough](README.md#pick-a-pair), then come back.

### Send x-location-id

Nothing to do yet. It explains that a menu belongs to one location, so our API needs to know which one. You send it in "Get the menu from your server" below.

### Handle inactive locations

**Try it:** open one of the test business's locations in the dashboard and turn it off in its settings. Refresh your site (restart isn't needed), and the location is gone from the list. Turn it back on when you're done.

## 4. Showing the Menu

### Know the shape

Nothing to do. It describes the menu you're about to get: categories, each with items and subcategories.

### Get the menu from your server

**Where:** `BusinessController.java`

Paste it **inside** the class: below the `}` that ends `getLocations`, and above the very last `}` of the file. Restart the server.

**Check:** open `http://localhost:8080/api/menu?locationId=YOUR_LOCATION_ID`, with an ID from `/api/locations`. You see the menu as text.

> **Site steps:** show the menu with your site's walkthrough, then come back.

**Check:** pick a location on your site. Its categories and items show below the picker.

### Items vs Options

Nothing to do. These next steps explain the data, for when you build a real menu page. To see the data itself, open `http://localhost:8080/api/menu?locationId=YOUR_LOCATION_ID` in your browser. The location IDs are in `http://localhost:8080/api/locations`.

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

**Try it:** turn off **API Key Active** and save. Refresh your site: the locations stop loading, and `http://localhost:8080/api/locations` shows an error. Turn it back on.

### Replace a leaked key

**Try it:** create a second key, put it in `.env` in place of the old one, then restart the server. Your site still works.

### Delete a key

**Try it:** delete the old key. Your site still works, because it uses the new one.

## 6. Caching (Recommended)

### Add the cache packages

**Where:** `server/pom.xml`

Find `<dependencies>` and paste both blocks right below it. Keep what's already there. Maven downloads them on the next start.

### Set how long to cache

**Where:** `application.properties`

Add the guide's line at the bottom.

### Cache the menu

**Where:** `BusinessController.java`, then `ServerApplication.java`

1. In `BusinessController.java`, put the `import` line with the other imports, below the `package` line.
2. Find `@GetMapping("/api/menu")` and the line below it. Replace those two lines with the guide's three.
3. In `ServerApplication.java` (the guide calls it "your Application class"), add the import and `@EnableCaching`. The finished file:

   ```java
   package com.example.server;

   import org.springframework.boot.SpringApplication;
   import org.springframework.boot.autoconfigure.SpringBootApplication;
   import org.springframework.cache.annotation.EnableCaching;

   @EnableCaching
   @SpringBootApplication
   public class ServerApplication {

   	public static void main(String[] args) {
   		SpringApplication.run(ServerApplication.class, args);
   	}

   }
   ```

4. Restart the server.

**Check:** pick the same location a few times quickly. The terminal prints `GET /api/business/menu` once. `GET /api/business/locations` still prints every time, because only the menu is cached here.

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

Yes, Spring Boot is your server.

### Create a webhook

**Where:** the platform

1. Open **API Keys**, then **Create Webhook**. The free plan allows one webhook, so delete the one from your last test first.
2. Name it `spring-boot test`.
3. Enter this address: `http://localhost:8080/api/webhook`

An `http://localhost` address only works while the platform runs on your own computer. A live site needs a public `https://` address.

### Save the secret

**Where:** `server/.env`

Copy the secret and add it on its own line below your API key. Copy all of it, including the `whsec_` at the start. It's only shown once.

```bash
WEBHOOK_SECRET=whsec_your_secret
```

### Cache for longer

**Where:** `application.properties`

Replace the `spring.cache.caffeine.spec` line. The only change is `10s` to `5m`.

### Receive the message

**Where:** a new file, `WebhookController.java`, next to `BusinessController.java`

Paste the guide's code. Its first line, `package com.example.server;`, must be the same as in `BusinessController.java`.

This file has the check and the route together, so the guide has no "Add the check" step for Spring Boot.

The route must be `/api/webhook`, because that's the end of the address you entered in step 3 of [Create a webhook](#create-a-webhook): `http://localhost:8080/api/webhook`.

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

`application.properties`, except for your key and secret, which stay in `.env`:

```properties
spring.application.name=server
spring.config.import=optional:file:.env[.properties]
spring.cache.caffeine.spec=maximumSize=100,expireAfterWrite=5m
```

`BusinessController.java`:

```text
package com.example.server;       always first
import ...
@RestController
public class BusinessController {
  private final RestClient api;
  public BusinessController(...)  adds your key to every call
  @GetMapping("/api/locations")
  @Cacheable(...)
  @GetMapping("/api/menu")
}
```

## Running it again later

```bash
cd apps/platform/docs/framework-walkthroughs/containers
docker compose up -d node java
docker compose exec java bash
cd spring-boot/server
./mvnw spring-boot:run
```

## If something goes wrong

| What you see | Why, and what to do |
| --- | --- |
| `Could not resolve placeholder 'BUSINESS_PLATFORM_API_KEY'` | Spring didn't find your key. Check that `.env` is in `server`, that `application.properties` has the import line, and that you started from `server`. The same goes for `WEBHOOK_SECRET`. |
| `COMPILATION ERROR` with `cannot find symbol` | An `import` line is missing. The error names the word it doesn't know. |
| `class, interface, enum, or record expected` | The code was pasted outside the class. Move it above the last `}`. |
| 404 for your own address | The `package` line is missing or wrong, so Spring didn't find the class. |
| `HTTP/1.1 header parser received no bytes`, or 500 errors, on your own computer | This is the HTTP/2 problem described at the top. Use the container. |
| `{"error":"Unauthorized"}` with a 401 | Your API key is missing, wrong or turned off. Check `.env`, then restart your server. |
| The port is already in use | Another server still has it. In a container, run `docker compose restart java` to stop everything in it. On your computer, find the terminal it runs in and press `Ctrl+C`. |
| `502 Bad Gateway` in the browser | Your app isn't running in the container, or it's on another port. Start it again and read its terminal. |
| The server can't reach `localhost:3000` | The platform isn't running on your computer. Start it with `npm run dev:platform`. |
| Send Test fails with 401 | The secret in `.env` is wrong, or you didn't restart after saving it. In a container, also check the clock: see [the README](README.md#if-something-goes-wrong). |
| A 429 error | Too many calls in a minute. Wait a minute. |
