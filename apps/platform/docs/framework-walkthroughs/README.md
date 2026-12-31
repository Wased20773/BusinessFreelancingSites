---
title: Framework Walkthroughs
code-path:
  - /platform/src/data/guides.ts
  - /platform/src/data/frontends.ts
  - /platform/src/data/backends.ts
  - /platform/docs/framework-walkthroughs/containers

last-verified: 2026-12-30
status: in-progress
---

# Framework Walkthroughs

These pages help you test the developer guides by hand, for every framework, even if you've never used it. Each page has the same steps as the website's guides, in the same order, and adds what the guides leave out: where each file is, where exactly the code goes, how to run it, and what you should see.

**The code itself stays in the guides.** That way you test the real guides, and these pages can't show old code. Keep the two next to each other.

## The two halves

Every test has a **server** and a **site**:

- The **server** keeps the API key and calls the platform.
- The **site** is the page a visitor sees. It only talks to your server.

```text
Your browser → site → your server → the platform (localhost:3000)
                         ↑ webhook message when something changes
```

## Pick a pair

Take one page from each column. Next.js is both, so it needs no pair.

| Server | Port | | Site | Port |
| --- | --- | --- | --- | --- |
| [Express](express.md) | 4000 | | [Plain HTML](plain-html.md) | same as the server |
| [Flask](flask.md) | 5001 | | [React](react.md) | 5173 |
| [FastAPI](fastapi.md) | 8000 | | [Vue](vue.md) | 5173 |
| [Django](django.md) | 8000 | | [Svelte](svelte.md) | 5173 |
| [Spring Boot](spring-boot.md) | 8080 | | [Angular](angular.md) | 4200 |
| [ASP.NET Core](aspnet-core.md) | 5001 | | | |
| [Laravel](laravel.md) | 8000 | | | |
| [Next.js](nextjs.md) (both) | 3001 | | | |

Start from the **server's** page. It has every step and tells you when to switch to the site's page.

You don't need all 36 pairs. These 12 cover every framework:

- [ ] Next.js
- [ ] Express + React
- [ ] Express + Vue
- [ ] Express + Svelte
- [ ] Express + Angular
- [ ] Express + Plain HTML
- [ ] Flask + Plain HTML
- [ ] FastAPI + Plain HTML
- [ ] Django + Plain HTML
- [ ] Spring Boot + Plain HTML
- [ ] ASP.NET Core + Plain HTML
- [ ] Laravel + Plain HTML

Change one half at a time, so when something breaks you know which half it is.

For the four new Express pairs you can keep the finished server and only make a new site: rename the old `site` folder first, such as to `site-react`.

## Get the platform running

On the computer you test on, in the repo's folder:

```bash
git fetch
git switch feature/webhooks
git pull
npm install
npm run db:generate
```

Then check:

1. `apps/platform/.env.local` is there. Git doesn't carry it, so bring it over from your other computer. It must have `WEBHOOK_SIGNING_KEY`, or creating a webhook fails.
2. Docker Desktop and the Redis containers the platform uses are running.

Start the platform and leave it running:

```bash
npm run dev:platform
```

**Don't run any `prisma migrate` command.** Both computers use the same online database, and it already has the webhooks tables.

**Use a test business.** The dashboard writes to the real database, and you'll rename items and turn things off.

**The platform must be at port 3000**, because the guides' code calls it there. Start it before anything else.

## Containers

A container is a small Linux computer inside your computer. It already has the language installed, and deleting it leaves nothing behind. You need [Docker Desktop](https://www.docker.com/products/docker-desktop/), and VS Code with the **Dev Containers** extension to edit the files.

The file [containers/compose.yaml](containers/compose.yaml) describes one container per language. You run the same few commands for all of them.

| Container | For | Size |
| --- | --- | --- |
| `node` | Express, Next.js and every site | 1.7 GB |
| `python` | Flask, FastAPI, Django | 1.6 GB |
| `java` | Spring Boot | 0.7 GB |
| `dotnet` | ASP.NET Core | 1.3 GB |
| `php` | Laravel | 1.3 GB |
| `link` | connects the others, starts by itself | 0.1 GB |

### Start and go inside

Run these on your computer, in the repo's folder. Every `docker compose` command must run in the `containers` folder.

```bash
cd apps/platform/docs/framework-walkthroughs/containers
docker compose up -d node python
docker compose exec python bash
```

- `up -d` starts the containers you name. The first time, it downloads them.
- `exec python bash` opens a terminal **inside** the `python` container. Type `exit` to leave. The container keeps running.
- For a second terminal, open a new one on your computer and run `exec` again.

### Your files

Every container shows the same folder, `/work`. A file you make in one is there in all of them. That's why you can edit everything from one VS Code window:

1. In VS Code, press `F1` and pick **Dev Containers: Attach to Running Container**.
2. Pick `guide-tests-node-1`. A new window opens. The first time takes a minute.
3. Select **File**, then **Open Folder**, and enter `/work`.

A terminal in that window is always the `node` container. For the other languages, use `docker compose exec` in a normal terminal.

If VS Code offers to forward a port, ignore it. The ports already work.

### Why `localhost` works

Normally `localhost` inside a container means the container itself, so the guides' code couldn't reach the platform. The `link` container fixes that in both directions:

- Inside the containers, `localhost:3000` is the platform on your computer.
- On your computer, the ports in the table above lead to the apps in the containers.

So you copy the guides' code and addresses without changing anything.

### Stop and delete

| Command | What it does |
| --- | --- |
| `Ctrl+C` in the app's terminal | Stops that app |
| `docker compose restart python` | Stops everything in that container, for when a port is stuck |
| `docker compose down` | Stops the containers. Your files stay |
| `docker compose down -v` | Also **deletes every test project** in `/work` |
| `docker compose down -v --rmi all` | Also deletes the downloads, if nothing else uses them |

## Rules that save you trouble

- **Only one app per port.** Flask and ASP.NET Core share 5001. FastAPI, Django and Laravel share 8000. React, Vue and Svelte share 5173. Stop one before you start the other.
- **Containers or your computer, not both at once.** Run `docker compose down` before you run a project on your own computer, because the containers hold the same ports.
- **Keep test projects out of the repo.** They hold real API keys.
- **One API key is enough.** You can use the same key for every framework.
- **The free plan allows one webhook.** Delete the old one before you create the next.
- **Pick the location again after a refresh.** The page doesn't remember it.

## What to check

A framework passes when all of these are true:

1. The site lists the locations, and picking one shows its menu.
2. **Caching:** right after a rename, a refresh still shows the old name. After 10 seconds it shows the new one.
3. **Send Test** says "Test delivered".
4. **Webhook:** right after a rename, a refresh shows the new name, although the cache lasts 5 minutes.
5. With a wrong secret, **Send Test** fails with 401.
6. You never needed anything that isn't in the guide. If you did, write it down. That's a bug in the guide.

For each problem, write down the framework, the step's name, what you did, what you expected and what happened. Copy the full error.

## If something goes wrong

| What you see | Why, and what to do |
| --- | --- |
| `no configuration file provided` | You're not in the `containers` folder. |
| `port is already allocated`, or `bind: ...` when starting the containers | Something on your computer uses one of the ports. Stop that program, then run `docker compose up -d` again. |
| `502 Bad Gateway` in the browser | The containers work, but your app isn't running in there, or it's on another port. |
| The app can't reach `localhost:3000` | The platform isn't running, or it isn't at port 3000. |
| 401 from the API | The API key is wrong, turned off, or the server wasn't restarted after you saved `.env`. |
| 429 from the API | Too many calls in a minute. Wait a minute. |
| **Send Test** fails with 401, and the secret is right | The clock in the containers may be wrong, and messages older than 5 minutes are refused. Compare `docker compose exec node date -u` with the real UTC time. If it's off, restart Docker Desktop. |
| **Create Webhook** gives an error | `WEBHOOK_SIGNING_KEY` is missing in the platform's `.env.local`. |
| Docker says there's no space left | Delete containers you don't need, then their images. The sizes are in the table above. |

## What was tested before you

On 2026-12-30:

- Every server's first route answered calls from Windows through these containers, with the guides' code unchanged.
- Vue, Angular and Next.js ran in the `node` container and reached a server or the platform. Live reload worked with Vue.
- A webhook message reached Express in a container. A wrong secret was refused.
- Earlier, all 36 pairs passed the full guides in a browser, with a different setup than this one.

Not tested: clicking through these pages from start to end, VS Code's attach steps, macOS, Linux, and a live site with an `https://` address.
