---
title: Theme Preferences
code-path:
  - /platform/src/app/globals.css
  - /platform/src/app/layout.tsx
  - /platform/src/components/providers/ThemeProvider.tsx
  - /platform/src/lib/theme/themeOptions.ts
  - /platform/src/lib/theme/useHasMounted.ts
  - /platform/src/components/layout/ThemeMenu.tsx
  - /platform/src/components/layout/Header.tsx
  - /platform/src/components/ui/settings/ThemePreferences.tsx
  - /platform/src/app/settings/account/page.tsx
  - /platform/src/components/ui/ResponsiveToast.tsx
  - /platform/src/components/ui/tours/WorkspaceTour.tsx
  - /platform/src/components/ui/tours/DashboardTour.tsx
  - /platform/src/components/ui/tours/showTourCloseButton.ts

last-verified: 2026-12-21
status: in-progress
---

# Theme Preferences

## Overview

Every page in the platform can be shown in a light or a dark theme. Users pick how the app looks from three choices:

| Choice     | What the user sees                                                 |
| ---------- | ------------------------------------------------------------------ |
| **System** | Whatever their device is set to. This is the default for everyone. |
| **Light**  | Always light, no matter what the device says.                      |
| **Dark**   | Always dark, no matter what the device says.                       |

The choice is remembered **per device, in the browser**. It is not saved to the user's account and there is no database field for it.

## How the colors switch

All colors in the app come from named CSS variables in `globals.css` (for example `--panel`, `--form-background`, `--save-button`). Each name is defined twice:

- in `:root`, which holds the **light** value, and
- in `.dark`, which holds the matching **dark** value.

Tailwind classes such as `bg-panel` read those variables through the `@theme inline` block. So the whole app changes theme when one thing changes: whether the `<html>` element has the `dark` class.

```text
<html class="...">        →  light values from :root
<html class="... dark">   →  dark values from .dark
```

Turning dark mode on or off is just adding or removing that one class. No component needs to know which theme is active to pick its colors, because the variables do that for it.

## Where the choice is stored

When a user picks a theme, the word they picked (`"system"`, `"light"` or `"dark"`) is saved in the browser's `localStorage` under the key `theme`.

We save the **choice**, not the color it turned into. That difference matters for System: if we saved `"dark"` because the device happened to be dark at the time, the app would stay dark after the user switched their device back to light. Saving `"system"` means the app keeps asking the device every time.

When there is nothing saved yet (a first visit, a new browser, or cleared site data), the app uses **System**.

## Avoiding a white flash

The server builds the page before the browser has run any code, and the server cannot see the user's `localStorage` or device setting. So the HTML it sends cannot know which theme to use.

If we waited for React to load and then added the `dark` class, a dark mode user would see a white page for a moment on every full page load. To prevent that, a very small script is placed at the top of the page. The browser runs it **before it draws anything**. The script:

1. reads `theme` from `localStorage` (or uses `system` if it is empty),
2. if the choice is `system`, asks the device whether it prefers dark (`prefers-color-scheme`),
3. adds or removes the `dark` class on `<html>` and sets `color-scheme` so the browser's own parts (scrollbars, date pickers, form controls) match.

Because this script changes `<html>` before React takes over, React would normally warn that the page doesn't match what it expected. `suppressHydrationWarning` on the `<html>` tag tells React that this difference is on purpose. It only applies to that one tag, not to the rest of the page.

This follows the Next.js guide _Preventing flash before hydration_ (`node_modules/next/dist/docs/01-app/02-guides/preventing-flash-before-hydration.md`).

## The library

We use **next-themes**, which was already installed for the shadcn toast component. It does everything described above:

- writes the early script,
- saves and reads the choice in `localStorage`,
- adds and removes the `dark` class,
- listens for the device switching between light and dark while the page is open,
- keeps several open tabs in sync when the choice changes in one of them,
- gives components a `useTheme()` hook with the current choice and a `setTheme()` function.

It is set up once in `components/providers/ThemeProvider.tsx` and wraps the whole app in `app/layout.tsx`:

| Setting                     | Why                                                                                    |
| --------------------------- | -------------------------------------------------------------------------------------- |
| `attribute="class"`         | Our CSS switches on the `dark` class.                                                  |
| `defaultTheme="system"`     | New visitors follow their device.                                                      |
| `enableSystem`              | Makes System an option and watches the device setting.                                 |
| `enableColorScheme`         | Sets `color-scheme` so native browser controls match.                                  |
| `disableTransitionOnChange` | Switches instantly, instead of every hover/fade transition animating the color change. |
| `scriptProps`               | Stops a React development warning about script tags (see the Next.js guide above).     |

## Workflow

### First visit

1. The server sends the page with no theme class.
2. The early script finds nothing saved, so it uses System.
3. The device prefers dark, so `dark` is added to `<html>` before the first paint.
4. The page appears dark straight away. Nothing is saved yet.

### Picking a theme

1. The user picks **Light** in the homepage menu or in Settings → Account.
2. `setTheme("light")` saves `"light"` in `localStorage` and removes the `dark` class.
3. Every color updates at once, because they all read the CSS variables.
4. Other open tabs of the app switch too.

### Coming back later

1. The early script finds `"light"` saved and applies it before the first paint.
2. The device setting is ignored until the user picks System again.

### The device changes while the page is open

- On **System**, the app follows the change right away (for example, when a phone switches to dark at sunset).
- On **Light** or **Dark**, nothing happens.

### Another device

The phone has its own browser storage, so it starts on System even if the user picked Light on their laptop. This is by design.

## Where users change it

### Homepage nav bar

A round icon button sits just left of the Login button, on every screen size. Its icon shows the current choice (monitor, sun or moon). Clicking it opens a small dropdown with the three choices, built the same way as the Product / Resources / Company dropdowns:

- it opens on click,
- Escape, clicking outside or tabbing away closes it,
- picking a choice applies it and closes the menu,
- the active choice is marked.

It uses the existing `home-nav-menu` color names so it matches the other nav dropdowns.

### Settings → Account

A **Preferences** area sits between the account details and Delete Account. It has a **Theme** group of three radio buttons (System, Light, Dark), each with a short description.

- On small screens the options stack in a column.
- From the `sm` breakpoint up they sit in a row and share the width evenly.
- Picking one applies it right away. There is no Save button, because nothing is sent to the server.

The area uses the `panel` color names like the rest of the account page. It does not use the `form-*` names: nothing is typed here, and nothing is submitted.

### Everywhere else

The workspace, dashboard, onboarding and login pages have no switch. They use whatever the user picked, because the choice lives on `<html>`, which every page shares.

## Design decisions

- **Per device, not per account.** The homepage has visitors who aren't logged in, so the choice has to work without an account. It also means no database change, no API route and no wait for a server reply. If we want it to follow the user between devices later, we can add an account field and copy it into `localStorage` on login.
- **Three choices, with System as the default.** Most people already set light or dark on their device. Following it means most users never need to touch the setting.
- **Save the choice, not the result.** Explained above: it keeps System working after the device changes.
- **A dropdown in the nav, not a button that cycles.** All three choices are visible at once, so the user doesn't have to click through options to find the one they want.
- **Radio buttons in Settings.** Only one choice can be active, and radio buttons say that clearly. They also work with the keyboard (arrow keys move between them) and with screen readers for free.
- **Row on wide screens, column on small screens.** Uses the free horizontal space on large screens without squeezing the text on phones.

## Showing the current choice safely

On the server, and during React's first pass in the browser, the code can't know the saved choice yet. If the nav icon or the checked radio button were drawn from the saved choice straight away, the server's HTML and the browser's first pass could disagree.

So both controls wait until the page has loaded in the browser (`useHasMounted`) before showing which choice is active. Until then the nav button shows a neutral icon and no radio button is checked. This only affects the control itself, for a split second. The page colors are already correct thanks to the early script.

## Guided tours

The workspace and dashboard tours use **driver.js**, which ships its own white pop-up. Both tours pass `popoverClass: "tour-popover"`, and the **Guided tours** rules at the end of `globals.css` recolor that pop-up with our theme names, so it follows light and dark mode like everything else:

| Part of the pop-up        | Color names                      |
| ------------------------- | -------------------------------- |
| Pop-up and its arrow      | `panel`, `panel-border`          |
| Title and text            | `foreground`                     |
| Step count ("2 of 9")     | `muted-foreground`               |
| Next / Finish             | `save-button` set                |
| Back                      | outlined with `panel-border`     |
| Keyboard focus            | `input-focus-ring`               |
| X (skip tour)             | `muted-foreground`               |

Every step has an **X** in the top right, like the app's other modals (`components/ui/tours/showTourCloseButton.ts`). It skips the rest of the tour, and the tour is still saved as seen, so it won't start again. It is driver.js's own close button: the tours keep `allowClose: false`, so Escape or clicking the dark background can't end the tour by accident.

The buttons follow the app's hover rule: no hover color, they just become fully opaque. The pop-up also uses the app's font (Geist) instead of driver.js's default.

driver.js's own CSS is not in a Tailwind layer, so these rules aren't either, and each one starts with `.driver-popover.tour-popover` so it wins over the library's rules.
