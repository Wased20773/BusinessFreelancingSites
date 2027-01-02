import type { StaticImageData } from "next/image";
import AngularLogo from "@/components/icons/angular.svg";
import HtmlLogo from "@/components/icons/html5.svg";
import NextLogo from "@/components/icons/nextdotjs.svg";
import SvelteLogo from "@/components/icons/svelte.svg";
import ViteLogo from "@/components/icons/vite.svg";
import VueLogo from "@/components/icons/vuedotjs.svg";
import { withTypes, type GuideStep } from "./guides";

// The spots every frontend fills in the guides.
export type FrontendSlot = "create" | "connect" | "locationPicker" | "loadMenu";

export type Frontend = {
  label: string;
  icon: StaticImageData;
  // Keys of the backends it works with, the first is the default.
  backends: string[];
  steps: Record<FrontendSlot, GuideStep[]>;
};

const SEPARATE_BACKENDS = [
  "express",
  "flask",
  "fastapi",
  "django",
  "spring",
  "aspnet",
  "laravel",
];

const PICK_LOCATION =
  "For a business with several locations, list them in a select, else you can skip this step and just add your location ID to the env file.";

// Next.js keeps its files in app, other React projects in src.
function reactFile(file: string, nextFile = file) {
  return (port?: number) => (port ? `src/${file}` : `app/${nextFile}`);
}

// The parts of the menu the guides show.
const MENU_TYPES = `type Subcategory = {
  id: string;
  name: string;
  items: { id: string; name: string }[];
};
type Category = Subcategory & { subcategories: Subcategory[] };`;
const LOCATION_TYPE = "<{ id: string; address: string }[]>";

const SKIP_SITE = 'If you already have one, skip to "Create your server".';
const NEXT_TERMINAL =
  "Leave it running, and open a second terminal in the folder that has site in it for the next steps.";

// React, Vue and Svelte projects all run on Vite.
function createVite(name: string, template: string): GuideStep[] {
  const create = (template: string) => ({
    npm: `npm create vite@latest site -- --template ${template} --no-interactive`,
    pnpm: `pnpm create vite@latest site --template ${template} --no-interactive`,
    yarn: `yarn create vite site --template ${template} --no-interactive`,
    bun: `bun create vite@latest site --template ${template} --no-interactive`,
  });

  return [
    {
      title: "Create your app",
      description: `You need Node 22.12 or newer. This makes a ${name} app in a folder named site. It uses Vite, the tool that runs ${name} on your computer. ${SKIP_SITE}`,
      codes: [
        {
          label: "Terminal",
          code: () => create(template),
          typescript: {
            label: "Terminal",
            code: () => create(`${template}-ts`),
          },
        },
      ],
    },
    {
      title: "Start your app",
      description: `Your site is then at http://localhost:5173. ${NEXT_TERMINAL}`,
      codes: [
        {
          label: "Terminal",
          code: () => ({
            npm: `cd site\nnpm install\nnpm run dev`,
            pnpm: `cd site\npnpm install\npnpm dev`,
            yarn: `cd site\nyarn install\nyarn dev`,
            bun: `cd site\nbun install\nbun run dev`,
          }),
        },
      ],
    },
  ];
}

const createNext = (language: "--js" | "--ts") => ({
  npm: `npx create-next-app@latest site ${language} --app --no-src-dir --yes`,
  pnpm: `pnpm create next-app@latest site ${language} --app --no-src-dir --yes`,
  yarn: `yarn create next-app site ${language} --app --no-src-dir --yes`,
  bun: `bun create next-app@latest site ${language} --app --no-src-dir --yes`,
});

function connectVite(plugin: string, importLine: string): GuideStep {
  return {
    title: "Connect your site to your server",
    description:
      "Keep your site and your server in two separate folders, and run each one in its own terminal. They use two different ports while you build, so replace your Vite config with this. It sends every /api call to your server.",
    codes: [
      withTypes(
        "vite.config.js",
        "vite.config.ts",
        (_types, _baseUrl, port) => `${importLine}
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [${plugin}()],
  server: {
    proxy: { "/api": "http://localhost:${port}" }, // your server
  },
});`,
      ),
    ],
  };
}

// Next.js and Vite + React show the same components.
const reactPages: Pick<Frontend["steps"], "locationPicker" | "loadMenu"> = {
  locationPicker: [
    {
      title: "Let visitors pick a location",
      description: `${PICK_LOCATION} When a visitor picks one, its ID is saved in your page.`,
      codes: [
        withTypes(
          reactFile("components/ui/LocationPicker.jsx"),
          reactFile("components/ui/LocationPicker.tsx"),
          (types) => `"use client";

import { useEffect, useState } from "react";

export default function LocationPicker({
  selectedLocationId,
  setSelectedLocationId
}${types(`: {
  selectedLocationId: string;
  setSelectedLocationId: (id: string) => void;
}`)}) {
  const [locations, setLocations] = useState${types(LOCATION_TYPE)}([]);

  useEffect(() => {
    async function loadLocations() {
      try {
        const response = await fetch("/api/locations"); // calls your server
        if (!response.ok) throw new Error("Could not load locations");

        setLocations(await response.json());
      } catch (error) {
        console.error(error); // Your error message
      }
    }

    loadLocations();
  }, []);

  return (
    <select
      value={selectedLocationId}
      onChange={(e) => setSelectedLocationId(e.target.value)}
    >
      <option value="" disabled>Choose a location</option>
      {locations.map((location) => (
        <option key={location.id} value={location.id}>{location.address}</option>
      ))}
    </select>
  );
}`,
        ),
      ],
    },
    {
      title: "Use it in your page",
      description:
        "Replace everything in this file with the code below. It keeps the picked ID in the page that shows LocationPicker. Everything else on that page can then use it too.",
      codes: [
        withTypes(
          reactFile("App.jsx", "page.js"),
          reactFile("App.tsx", "page.tsx"),
          () => `"use client";

import { useState } from "react";
import LocationPicker from "./components/ui/LocationPicker";

export default function Page() {
  const [selectedLocationId, setSelectedLocationId] = useState("");

  return (
    <main>
      <LocationPicker
        selectedLocationId={selectedLocationId}
        setSelectedLocationId={setSelectedLocationId}
      />
      
      {/* The rest of your application */}
    </main>
  );
}`,
        ),
      ],
    },
  ],
  loadMenu: [
    {
      title: "Load the menu",
      description:
        "This gets the menu each time the picked location changes, and shows the name of every category and item. Then add it to your page in the two places marked below.",
      codes: [
        withTypes(
          reactFile("components/ui/Menu.jsx"),
          reactFile("components/ui/Menu.tsx"),
          (types) => `"use client";

import { useEffect, useState } from "react";
${types(`\n${MENU_TYPES}\n`)}
export default function Menu({ selectedLocationId }${types(": { selectedLocationId: string }")}) {
  const [menu, setMenu] = useState${types("<{ categories: Category[] }>")}({ categories: [] });

  useEffect(() => {
    async function loadMenu() {
      try {
        const response = await fetch("/api/menu?locationId=" + selectedLocationId); // calls your server
        if (!response.ok) throw new Error("Could not load the menu");

        setMenu(await response.json());
      } catch (error) {
        console.error(error); // Your error message
      }
    }

    loadMenu();
  }, [selectedLocationId]);

  return (
    <section>
      {menu.categories.map((category) => (
        <div key={category.id}>
          <h2>{category.name}</h2>
          {category.items.map((item) => (
            <div key={item.id}>{item.name}</div>
          ))}

          {category.subcategories.map((subcategory) => (
            <div key={subcategory.id}>
              <h3>{subcategory.name}</h3>
              {subcategory.items.map((item) => (
                <div key={item.id}>{item.name}</div>
              ))}
            </div>
          ))}
        </div>
      ))}

      {/* Look at the endpoints in the Documentation to view the full menu structure and fields */}
    </section>
  );
}`,
        ),
        withTypes(
          reactFile("App.jsx", "page.js"),
          reactFile("App.tsx", "page.tsx"),
          () => `"use client";

import { useState } from "react";
import LocationPicker from "./components/ui/LocationPicker";
import Menu from "./components/ui/Menu"; // 1. import it

export default function Page() {
  const [selectedLocationId, setSelectedLocationId] = useState("");

  return (
    <main>
      <LocationPicker
        selectedLocationId={selectedLocationId}
        setSelectedLocationId={setSelectedLocationId}
      />

      {/* 2. show it under the picker */}
      {selectedLocationId && <Menu selectedLocationId={selectedLocationId} />}

      {/* The rest of your application */}
    </main>
  );
}`,
        ),
      ],
    },
  ],
};

export const frontends: Record<string, Frontend> = {
  nextjs: {
    label: "Next.js",
    icon: NextLogo,
    backends: ["nextjs"],
    steps: {
      create: [
        {
          title: "Create your app",
          description:
            "You need Node 20.9 or newer. This makes a Next.js app in a folder named site. It's also your server, so this is the only project you need, and your .env file goes in here. Skip this guide if you already have one.",
          codes: [
            {
              label: "Terminal",
              code: () => createNext("--js"),
              typescript: {
                label: "Terminal",
                code: () => createNext("--ts"),
              },
            },
          ],
        },
        {
          title: "Start your app",
          description: "Your site is then at http://localhost:3000.",
          codes: [
            {
              label: "Terminal",
              code: () => ({
                npm: `cd site\nnpm run dev`,
                pnpm: `cd site\npnpm dev`,
                yarn: `cd site\nyarn dev`,
                bun: `cd site\nbun run dev`,
              }),
            },
          ],
        },
      ],
      connect: [],
      ...reactPages,
    },
  },

  react: {
    label: "Vite + React",
    icon: ViteLogo,
    backends: SEPARATE_BACKENDS,
    steps: {
      create: createVite("React", "react"),
      connect: [
        connectVite("react", 'import react from "@vitejs/plugin-react";'),
      ],
      ...reactPages,
    },
  },

  vue: {
    label: "Vite + Vue",
    icon: VueLogo,
    backends: SEPARATE_BACKENDS,
    steps: {
      create: createVite("Vue", "vue"),
      connect: [connectVite("vue", 'import vue from "@vitejs/plugin-vue";')],
      locationPicker: [
        {
          title: "Let visitors pick a location",
          description: `${PICK_LOCATION} When a visitor picks one, v-model saves its ID in your page.`,
          codes: [
            withTypes(
              "src/components/LocationPicker.vue",
              "src/components/LocationPicker.vue",
              (types) => `<script setup${types(' lang="ts"')}>
import { onMounted, ref } from "vue";

const selectedLocationId = defineModel${types("<string>")}();
const locations = ref${types(LOCATION_TYPE)}([]);

async function loadLocations() {
  try {
    const response = await fetch("/api/locations"); // calls your server
    if (!response.ok) throw new Error("Could not load locations");

    locations.value = await response.json();
  } catch (error) {
    console.error(error); // Your error message
  }
}

onMounted(loadLocations);
</script>

<template>
  <select v-model="selectedLocationId">
    <option value="" disabled>Choose a location</option>
    <option v-for="location in locations" :key="location.id" :value="location.id">
      {{ location.address }}
    </option>
  </select>
</template>`,
            ),
          ],
        },
        {
          title: "Use it in your page",
          description:
            "Replace everything in this file with the code below. It keeps the picked ID in the page that shows LocationPicker. Everything else on that page can then use it too.",
          codes: [
            withTypes(
              "src/App.vue",
              "src/App.vue",
              (types) => `<script setup${types(' lang="ts"')}>
import { ref } from "vue";
import LocationPicker from "./components/LocationPicker.vue";

const selectedLocationId = ref("");
</script>

<template>
  <main>
    <LocationPicker v-model="selectedLocationId" />

    <!-- The rest of your application -->
  </main>
</template>`,
            ),
          ],
        },
      ],
      loadMenu: [
        {
          title: "Load the menu",
          description:
            "This gets the menu each time the picked location changes, and shows the name of every category and item. Then add it to your page in the two places marked below.",
          codes: [
            withTypes(
              "src/components/Menu.vue",
              "src/components/Menu.vue",
              (types) => `<script setup${types(' lang="ts"')}>
import { ref, watch } from "vue";
${types(`\n${MENU_TYPES}\n`)}
const props = defineProps${types("<{ selectedLocationId: string }>()") || '(["selectedLocationId"])'};
const menu = ref${types("<{ categories: Category[] }>")}({ categories: [] });

async function loadMenu() {
  try {
    const response = await fetch("/api/menu?locationId=" + props.selectedLocationId); // calls your server
    if (!response.ok) throw new Error("Could not load the menu");

    menu.value = await response.json();
  } catch (error) {
    console.error(error); // Your error message
  }
}

watch(() => props.selectedLocationId, loadMenu, { immediate: true });
</script>

<template>
  <section>
    <div v-for="category in menu.categories" :key="category.id">
      <h2>{{ category.name }}</h2>
      <div v-for="item in category.items" :key="item.id">{{ item.name }}</div>

      <div v-for="subcategory in category.subcategories" :key="subcategory.id">
        <h3>{{ subcategory.name }}</h3>
        <div v-for="item in subcategory.items" :key="item.id">{{ item.name }}</div>
      </div>
    </div>

    <!-- Look at the endpoints in the Documentation to view the full menu structure and fields -->
  </section>
</template>`,
            ),
            withTypes(
              "src/App.vue",
              "src/App.vue",
              (types) => `<script setup${types(' lang="ts"')}>
import { ref } from "vue";
import LocationPicker from "./components/LocationPicker.vue";
import Menu from "./components/Menu.vue"; // 1. import it

const selectedLocationId = ref("");
</script>

<template>
  <main>
    <LocationPicker v-model="selectedLocationId" />

    <!-- 2. show it under the picker -->
    <Menu v-if="selectedLocationId" :selectedLocationId="selectedLocationId" />

    <!-- The rest of your application -->
  </main>
</template>`,
            ),
          ],
        },
      ],
    },
  },

  angular: {
    label: "Angular",
    icon: AngularLogo,
    backends: SEPARATE_BACKENDS,
    steps: {
      create: [
        {
          title: "Create your app",
          description: `You need Node 24.15 or newer. This makes an Angular app in a folder named site. ${SKIP_SITE}`,
          codes: [
            {
              label: "Terminal",
              code: () => ({
                npm: `npx @angular/cli@latest new site --defaults`,
                pnpm: `pnpm dlx @angular/cli@latest new site --defaults --package-manager pnpm`,
                yarn: `npx @angular/cli@latest new site --defaults --package-manager yarn`,
                bun: `bunx @angular/cli@latest new site --defaults --package-manager bun`,
              }),
            },
          ],
        },
        {
          title: "Start your app",
          description: `Your site is then at http://localhost:4200. ${NEXT_TERMINAL}`,
          codes: [
            {
              label: "Terminal",
              code: () => ({
                npm: `cd site\nnpm start`,
                pnpm: `cd site\npnpm start`,
                yarn: `cd site\nyarn start`,
                bun: `cd site\nbun run start`,
              }),
            },
          ],
        },
      ],
      connect: [
        {
          title: "Connect your site to your server",
          description:
            "Keep your site and your server in two separate folders, and run each one in its own terminal. They use two different ports while you build, so add this file to your site's folder. Then stop your site and start it with the command below from now on. It sends every /api call to your server.",
          codes: [
            {
              label: "proxy.conf.json",
              code: (_baseUrl, port) => `{
  "/api": {
    "target": "http://localhost:${port}"
  }
}`,
            },
            {
              label: "Terminal",
              code: () => ({
                npm: `npx ng serve --proxy-config proxy.conf.json`,
                pnpm: `pnpm ng serve --proxy-config proxy.conf.json`,
                yarn: `yarn ng serve --proxy-config proxy.conf.json`,
                bun: `bunx ng serve --proxy-config proxy.conf.json`,
              }),
            },
          ],
        },
      ],
      locationPicker: [
        {
          title: "Let visitors pick a location",
          description: `${PICK_LOCATION} When a visitor picks one, model saves its ID in your page.`,
          codes: [
            {
              label: "src/app/location-picker.ts",
              code: () => `import { Component, model, OnInit, signal } from "@angular/core";

@Component({
  selector: "app-location-picker",
  template: \`
    <select
      [value]="selectedLocationId()"
      (change)="selectedLocationId.set($any($event.target).value)"
    >
      <option value="" disabled>Choose a location</option>
      @for (location of locations(); track location.id) {
        <option [value]="location.id">{{ location.address }}</option>
      }
    </select>
  \`,
})
export class LocationPicker implements OnInit {
  selectedLocationId = model("");
  locations = signal<{ id: string; address: string }[]>([]);

  ngOnInit() {
    this.loadLocations();
  }

  async loadLocations() {
    try {
      const response = await fetch("/api/locations"); // calls your server
      if (!response.ok) throw new Error("Could not load locations");

      this.locations.set(await response.json());
    } catch (error) {
      console.error(error); // Your error message
    }
  }
}`,
            },
          ],
        },
        {
          title: "Use it in your page",
          description:
            "Replace everything in this file with the code below. It keeps the picked ID in the page that shows LocationPicker. Everything else on that page can then use it too.",
          codes: [
            {
              label: "src/app/app.ts",
              code: () => `import { Component, signal } from "@angular/core";
import { LocationPicker } from "./location-picker";

@Component({
  selector: "app-root",
  imports: [LocationPicker],
  styleUrl: "./app.css",
  template: \`
    <main>
      <app-location-picker [(selectedLocationId)]="selectedLocationId" />

      <!-- The rest of your application -->
    </main>
  \`,
})
export class App {
  selectedLocationId = signal("");
}`,
            },
          ],
        },
      ],
      loadMenu: [
        {
          title: "Load the menu",
          description:
            "This gets the menu each time the picked location changes, and shows the name of every category and item. Then add it to your page in the three places marked below.",
          codes: [
            {
              label: "src/app/menu.ts",
              code: () => `import { Component, effect, input, signal } from "@angular/core";

@Component({
  selector: "app-menu",
  template: \`
    <section>
      @for (category of menu().categories; track category.id) {
        <h2>{{ category.name }}</h2>
        @for (item of category.items; track item.id) {
          <div>{{ item.name }}</div>
        }

        @for (subcategory of category.subcategories; track subcategory.id) {
          <h3>{{ subcategory.name }}</h3>
          @for (item of subcategory.items; track item.id) {
            <div>{{ item.name }}</div>
          }
        }
      }

      <!-- Look at the endpoints in the Documentation to view the full menu structure and fields -->
    </section>
  \`,
})
export class Menu {
  selectedLocationId = input.required<string>();
  menu = signal<{ categories: any[] }>({ categories: [] });

  constructor() {
    effect(() => {
      this.loadMenu(this.selectedLocationId());
    });
  }

  async loadMenu(locationId: string) {
    try {
      const response = await fetch("/api/menu?locationId=" + locationId); // calls your server
      if (!response.ok) throw new Error("Could not load the menu");

      this.menu.set(await response.json());
    } catch (error) {
      console.error(error); // Your error message
    }
  }
}`,
            },
            {
              label: "src/app/app.ts",
              code: () => `import { Component, signal } from "@angular/core";
import { LocationPicker } from "./location-picker";
import { Menu } from "./menu"; // 1. import it

@Component({
  selector: "app-root",
  imports: [LocationPicker, Menu], // 2. add Menu
  styleUrl: "./app.css",
  template: \`
    <main>
      <app-location-picker [(selectedLocationId)]="selectedLocationId" />

      <!-- 3. show it under the picker -->
      @if (selectedLocationId()) {
        <app-menu [selectedLocationId]="selectedLocationId()" />
      }

      <!-- The rest of your application -->
    </main>
  \`,
})
export class App {
  selectedLocationId = signal("");
}`,
            },
          ],
        },
      ],
    },
  },

  svelte: {
    label: "Vite + Svelte",
    icon: SvelteLogo,
    backends: SEPARATE_BACKENDS,
    steps: {
      create: createVite("Svelte", "svelte"),
      connect: [
        connectVite(
          "svelte",
          'import { svelte } from "@sveltejs/vite-plugin-svelte";',
        ),
      ],
      locationPicker: [
        {
          title: "Let visitors pick a location",
          description: `${PICK_LOCATION} When a visitor picks one, $bindable lets it save the ID in your page.`,
          codes: [
            withTypes(
              "src/lib/LocationPicker.svelte",
              "src/lib/LocationPicker.svelte",
              (types) => `<script${types(' lang="ts"')}>
  import { onMount } from "svelte";

  let { selectedLocationId = $bindable() }${types(": { selectedLocationId: string }")} = $props();
  let locations = $state${types(LOCATION_TYPE)}([]);

  async function loadLocations() {
    try {
      const response = await fetch("/api/locations"); // calls your server
      if (!response.ok) throw new Error("Could not load locations");

      locations = await response.json();
    } catch (error) {
      console.error(error); // Your error message
    }
  }

  onMount(() => {
    loadLocations();
  });
</script>

<select bind:value={selectedLocationId}>
  <option value="" disabled>Choose a location</option>
  {#each locations as location (location.id)}
    <option value={location.id}>{location.address}</option>
  {/each}
</select>`,
            ),
          ],
        },
        {
          title: "Use it in your page",
          description:
            "Replace everything in this file with the code below. It keeps the picked ID in the page that shows LocationPicker. Everything else on that page can then use it too.",
          codes: [
            withTypes(
              "src/App.svelte",
              "src/App.svelte",
              (types) => `<script${types(' lang="ts"')}>
  import LocationPicker from "./lib/LocationPicker.svelte";

  let selectedLocationId = $state("");
</script>

<main>
  <LocationPicker bind:selectedLocationId />

  <!-- The rest of your application -->
</main>`,
            ),
          ],
        },
      ],
      loadMenu: [
        {
          title: "Load the menu",
          description:
            "This gets the menu each time the picked location changes, and shows the name of every category and item. Then add it to your page in the two places marked below.",
          codes: [
            withTypes(
              "src/lib/Menu.svelte",
              "src/lib/Menu.svelte",
              (types) => `<script${types(' lang="ts"')}>
${types(`${MENU_TYPES.replace(/^/gm, "  ")}\n\n`)}  let { selectedLocationId }${types(": { selectedLocationId: string }")} = $props();
  let menu = $state${types("<{ categories: Category[] }>")}({ categories: [] });

  async function loadMenu(locationId${types(": string")}) {
    try {
      const response = await fetch("/api/menu?locationId=" + locationId); // calls your server
      if (!response.ok) throw new Error("Could not load the menu");

      menu = await response.json();
    } catch (error) {
      console.error(error); // Your error message
    }
  }

  $effect(() => {
    loadMenu(selectedLocationId);
  });
</script>

<section>
  {#each menu.categories as category (category.id)}
    <h2>{category.name}</h2>
    {#each category.items as item (item.id)}
      <div>{item.name}</div>
    {/each}

    {#each category.subcategories as subcategory (subcategory.id)}
      <h3>{subcategory.name}</h3>
      {#each subcategory.items as item (item.id)}
        <div>{item.name}</div>
      {/each}
    {/each}
  {/each}

  <!-- Look at the endpoints in the Documentation to view the full menu structure and fields -->
</section>`,
            ),
            withTypes(
              "src/App.svelte",
              "src/App.svelte",
              (types) => `<script${types(' lang="ts"')}>
  import LocationPicker from "./lib/LocationPicker.svelte";
  import Menu from "./lib/Menu.svelte"; // 1. import it

  let selectedLocationId = $state("");
</script>

<main>
  <LocationPicker bind:selectedLocationId />

  <!-- 2. show it under the picker -->
  {#if selectedLocationId}
    <Menu {selectedLocationId} />
  {/if}

  <!-- The rest of your application -->
</main>`,
            ),
          ],
        },
      ],
    },
  },

  html: {
    label: "HTML",
    icon: HtmlLogo,
    backends: SEPARATE_BACKENDS,
    steps: {
      // Its files go in the server's folder, so there is no app to create.
      create: [],
      // The backend serves the page, so there is nothing to connect.
      connect: [],
      locationPicker: [
        {
          title: "Add the location picker",
          description:
            "For a business with several locations, add a select to your page, then load your script below it. If there's only one location, skip this step and just add your location ID to the env file.",
          codes: [
            {
              label: "index.html",
              code: () => `<select id="location-picker" autocomplete="off">
  <option value="" disabled selected>Choose a location</option>
</select>

<!-- The rest of your application -->

<script src="locations.js"></script>`,
            },
          ],
        },
        {
          title: "Load the locations",
          description:
            "This gets the locations from your server and adds each one to the select.",
          codes: [
            {
              label: "locations.js",
              code: () => `const locationPicker = document.getElementById("location-picker");

async function loadLocations() {
  try {
    const response = await fetch("/api/locations"); // calls your server
    if (!response.ok) throw new Error("Could not load locations");

    const locations = await response.json();
    for (const location of locations) {
      locationPicker.add(new Option(location.address, location.id));
    }
  } catch (error) {
    console.error(error); // Your error message
  }
}

loadLocations();`,
            },
          ],
        },
      ],
      loadMenu: [
        {
          title: "Add a place for the menu",
          description:
            "Add the two lines marked below to your page. Keep menu.js after locations.js, because it uses the location picker from that file.",
          codes: [
            {
              label: "index.html",
              code: () => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>My site</title>
  </head>
  <body>
    <select id="location-picker" autocomplete="off">
      <option value="" disabled selected>Choose a location</option>
    </select>

    <!-- 1. add a place for the menu -->
    <section id="menu"></section>

    <!-- The rest of your application -->

    <script src="locations.js"></script>
    <!-- 2. load the menu last -->
    <script src="menu.js"></script>
  </body>
</html>`,
            },
          ],
        },
        {
          title: "Load the menu",
          description:
            "This gets the menu each time a visitor picks a location, and shows the name of every category and item.",
          codes: [
            {
              label: "menu.js",
              code: () => `const menuSection = document.getElementById("menu");

function addToMenu(tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  menuSection.append(element);
}

async function loadMenu(selectedLocationId) {
  try {
    const response = await fetch("/api/menu?locationId=" + selectedLocationId); // calls your server
    if (!response.ok) throw new Error("Could not load the menu");

    const menu = await response.json();

    menuSection.replaceChildren(); // removes the last location's menu

    for (const category of menu.categories) {
      addToMenu("h2", category.name);
      for (const item of category.items) addToMenu("div", item.name);

      for (const subcategory of category.subcategories) {
        addToMenu("h3", subcategory.name);
        for (const item of subcategory.items) addToMenu("div", item.name);
      }
    }

    // Look at the endpoints in the Documentation to view the full menu structure and fields
  } catch (error) {
    console.error(error); // Your error message
  }
}

locationPicker.addEventListener("change", () => loadMenu(locationPicker.value));`,
            },
          ],
        },
      ],
    },
  },
};
