---
title: Homepage Pages
code-path:
  - /platform/src/data/homeLinks.ts
  - /platform/src/components/layout/Header.tsx
  - /platform/src/components/layout/Footer.tsx
  - /platform/src/app/page.tsx
  - /platform/src/app/businesses/[businessId]/(workspace)/api-reference/page.tsx
  - /platform/src/data/apiReference.ts
  - /platform/src/app/onboarding/OnBoardingOptions.tsx

last-verified: 2026-12-22
status: in-progress
---

# Homepage Pages

## Overview

The homepage is the public face of the platform. Today it is a single page with sections: features, pricing, Q&A and contact. The nav bar also links to four pages that don't exist yet:

| Page           | Route             | Status  |
| -------------- | ----------------- | ------- |
| For Developers | `/for-developers` | Planned |
| Documentation  | `/documentation`  | Planned |
| Guides         | `/guides`         | Planned |
| About Us       | `/about-us`       | Started |

Most of what these pages need already exists in the app: the in-app API Reference and its data, the public API docs in `docs/api_routes`, and the tour text that explains the workspace and dashboard.

## Who each page is for

Each page answers one question for one kind of reader. Keeping them apart stops the pages from repeating each other.

| Page           | Reader                                 | The question it answers                   |
| -------------- | -------------------------------------- | ----------------------------------------- |
| For Developers | A developer deciding whether to use it | "Why should I build on this?"             |
| Documentation  | A developer already building           | "What exactly does each endpoint return?" |
| Guides         | A business owner or staff member       | "How do I do this in the app?"            |
| About Us       | Anyone curious                         | "Who is behind this, and why?"            |

The main line: **Documentation is for developers, Guides are for business owners.**

## Step 1: The shared frame

Before any new page, the homepage and the new pages need to share one frame: the same header (with the theme menu), the same footer, and the same background. A route group (a folder in parentheses, which doesn't change the URL) holds them all under one layout, so every public page looks like part of the same site: `app/(marketing)/layout.tsx` adds the header and footer, and `app/(marketing)/page.tsx` is the homepage. The double dashed line between sections is one shared component, `SectionDivider`.

The nav's jump links (`#features`, `#pricing`, `#faq`, `#contact`) only work while you are on the homepage. From `/guides` they would go nowhere, so they become `/#features`, `/#pricing` and so on. From the homepage they still just scroll; from any other page they go to the homepage and then scroll.

## Step 2: Documentation (shared API Reference)

Documentation is **public**: no login needed. Developers like to look at an API before signing up.

It shows the same content as the in-app **API Reference** page in the workspace. Rather than copying it, the API Reference becomes one shared piece that both pages use, and both read from the same data file (`data/apiReference.ts`). Updating an endpoint updates both pages.

The shared piece is `components/ui/api-reference/ApiReference.tsx`. The workspace page passes it a `businessId`; `/documentation` doesn't. Almost everything is the same for everyone: the base URL, authentication, the endpoints, sample responses and errors. Only the parts that belong to a single business differ:

| Part                          | In-app (workspace)                    | Public (`/documentation`)           |
| ----------------------------- | ------------------------------------- | ----------------------------------- |
| Page title                    | API Reference                         | Documentation                       |
| Download Business JSON button | Shown (the business's real data)      | Hidden (sample JSON downloads stay) |
| Link to create an API key     | Goes to that business's API Keys page | Goes to login (may change)          |
| Rate limits                   | Links to the business's Billing page  | Links to Pricing (`/#pricing`)      |

Rate limits depend on the business's plan, so the reference no longer states fixed numbers. It points to where each plan's limits are listed instead. The login link for API keys is a first pass and may change.

Everything else is shared as is, including the side menu (`ApiReferenceSidebar.tsx`). On wide screens it sits on the left and stays in view while scrolling. It lists Getting started, every endpoint and Errors, and it highlights the section being read. On small screens, a full-width **Endpoints** button sits between the intro and Getting started. Once scrolled past, it sticks and shrinks into a circle on the left, floating over the docs. It opens the same menu in a panel that slides in from the left, over the docs. Picking a link, the X, Escape or tapping outside closes it. The public page sits in the shared frame from step 1; the in-app page stays inside the workspace layout.

### Onboarding link

When someone picks **Developer** during onboarding, the "Developer Access" box explains that developers join a business by invitation. It also gets a short link to `/documentation` ("New to the API? Read the documentation"), so a new developer knows where to start while they wait. The arrow is a lucide icon, like the rest of the app.

## Step 3: For Developers

A page built like the homepage, but in a "developer" style. Its job is to sell, not to teach: anything detailed links to Documentation. The exact content is still being decided; the starting point is:

- **Hero:** one line on what developers get, such as "Your client's menu, hours and contacts as JSON. They edit it, your site updates."
- **How it works, in three steps:** get added to the business as a Developer, create an API key, fetch from your site.
- **One code example:** the same fetch snippet shown on the API Reference.
- **What's included:** the read-only public API, API keys, sample data to build against, and the rate limits.
- **Endpoints at a glance:** every endpoint's method and path, each linking to its section in Documentation.
- **Calls to action:** "Read the docs" (Documentation) and "Get started" (login).

The page is `app/(marketing)/for-developers/page.tsx`, and its text lives in `data/forDevelopers.ts`. The three steps reuse the homepage's How It Works cards, and the code example comes from the same helper as the API Reference (`lib/api-reference/fetchSnippet.ts`), so they always match.

## Step 4: Guides

Step-by-step help for using the app, written for business owners and staff.

### Guides are data, not files

Guides are **not** Markdown files. They live in one object in code, where each guide is its own block with a key and an array of steps:

```ts
export const guides = {
  "create-your-menu": {
    title: "Create your menu",
    summary: "Add categories, items and prices.",
    steps: [
      { title: "Open the Menu tab", description: "..." },
      { title: "Create a category", description: "..." },
    ],
  },
  "invite-members": {
    // ...
  },
} satisfies Record<string, Guide>;
```

- **Adding a guide** means adding one more block to the object.
- **Getting a guide** uses its key: `guides["create-your-menu"]`.
- **The key is also the URL:** `/guides/create-your-menu` loads `guides["create-your-menu"]`, and an unknown key shows a "not found" page.
- `/guides` lists every guide from the same object.

Each step starts with a title and a description. More fields (an image, a tip, a link into the app) get added as the guides design needs them.

### Design

Bryan leads the design of the guides. The data shape and the pages that load a guide come first; the look follows his direction.

### First guides

A starter set, written from the tour text and what each page already does:

- Create your business
- Add a location
- Build your menu
- Use add-ons
- Set your hours
- Add contacts and socials
- Invite members and set access levels
- Plans and billing

## About Us

Started: clicking a worker's image lights it up and shows their story below it (`src/components/ui/WorkerGallery.tsx`). The workers are in `src/data/aboutUs.ts`. The photos are still to come, and Arsh still has to approve being on it.

## Build order

1. The shared frame, and the jump links become `/#...`.
2. Documentation: the API Reference becomes a shared piece; the public page and the onboarding link.
3. For Developers.
4. Guides: the data shape and the loading pages, then the design with Bryan.
5. About Us, when Bryan is ready.

## Design decisions

- **Documentation is public.** Developers can judge the API before creating an account.
- **One source for the API Reference.** The in-app and public pages share one piece and one data file, so they never drift apart.
- **Docs for developers, Guides for business owners.** Each reader gets the page written for them.
- **Guides as a keyed object, not Markdown.** Adding a guide is adding a block, a guide is fetched by its key, and the object can feed a custom guides design.
- **Onboarding points developers to the docs.** It gives them something useful to do while they wait for an invitation.
- **About Us waits.** Its design and story come from Bryan.
