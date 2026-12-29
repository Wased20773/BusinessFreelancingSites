import type { ComponentType, SVGProps } from "react";
import { Atom, ChevronDown, CodeXml, Flame, Shield } from "lucide-react";
import type { GuideStep } from "./guides";

// The spots every frontend fills in the guides.
export type FrontendSlot = "connect" | "locationPicker" | "loadMenu";

export type FrameworkIcon = ComponentType<SVGProps<SVGSVGElement>>;

export type Frontend = {
  label: string;
  icon: FrameworkIcon;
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

// React, Vue and Svelte projects all run on Vite.
function connectVite(plugin: string, importLine: string): GuideStep {
  return {
    title: "Connect your site to your server",
    description:
      "While you build, your site and your server run on two different ports. Add server to your Vite config, so a call to /api/locations reaches your server. Once it's online, keep both on the same domain.",
    codeLabel: "vite.config.js",
    code: (_baseUrl, port) => `${importLine}
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [${plugin}()],
  server: {
    proxy: { "/api": "http://localhost:${port}" }, // your server
  },
});`,
  };
}

export const frontends: Record<string, Frontend> = {
  react: {
    label: "React",
    icon: Atom,
    backends: ["nextjs", ...SEPARATE_BACKENDS],
    steps: {
      connect: [
        connectVite("react", 'import react from "@vitejs/plugin-react";'),
      ],
      locationPicker: [
        {
          title: "Let visitors pick a location",
          description: `${PICK_LOCATION} When a visitor picks one, its ID is saved in your page.`,
          codeLabel: "components/ui/LocationPicker.jsx",
          code: () => `"use client";

import { useEffect, useState } from "react";

export default function LocationPicker({
  selectedLocationId,
  setSelectedLocationId
}) {
  const [locations, setLocations] = useState([]);

  async function loadLocations() {
    try {
      const response = await fetch("/api/locations"); // calls your server
      if (!response.ok) throw new Error("Could not load locations");

      setLocations(await response.json());
    } catch (error) {
      // Your error message
    }
  }

  useEffect(() => {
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
        },
        {
          title: "Use it in your page",
          description:
            "Keep the picked ID in the page that shows LocationPicker. Everything else on that page can then use it too.",
          codeLabel: "Your page",
          code: () => `"use client";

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
        },
      ],
      loadMenu: [
        {
          title: "Load the menu",
          description:
            "This gets the menu each time the picked location changes. Add it to your page below LocationPicker: {selectedLocationId && <Menu selectedLocationId={selectedLocationId} />}",
          codeLabel: "components/ui/Menu.jsx",
          code: () => `"use client";

import { useEffect, useState } from "react";

export default function Menu({ selectedLocationId }) {
  const [menu, setMenu] = useState({ categories: [] });

  async function loadMenu() {
    try {
      const response = await fetch("/api/menu?locationId=" + selectedLocationId); // calls your server
      if (!response.ok) throw new Error("Could not load the menu");

      setMenu(await response.json());
    } catch (error) {
      // Your error message
    }
  }

  useEffect(() => {
    loadMenu();
  }, [selectedLocationId]);

  return (
    <section>
      {/* Access the categories list, item list for each category, and each item's name and price. */}
      {/* Look at the endpoints in the Documentation to view the full menu structure and fields */}
    </section>
  );
}`,
        },
      ],
    },
  },

  vue: {
    label: "Vue",
    icon: ChevronDown, // stand-in until we have the logo
    backends: SEPARATE_BACKENDS,
    steps: {
      connect: [connectVite("vue", 'import vue from "@vitejs/plugin-vue";')],
      locationPicker: [
        {
          title: "Let visitors pick a location",
          description: `${PICK_LOCATION} When a visitor picks one, v-model saves its ID in your page.`,
          codeLabel: "src/components/LocationPicker.vue",
          code: () => `<script setup>
import { onMounted, ref } from "vue";

const selectedLocationId = defineModel();
const locations = ref([]);

async function loadLocations() {
  try {
    const response = await fetch("/api/locations"); // calls your server
    if (!response.ok) throw new Error("Could not load locations");

    locations.value = await response.json();
  } catch (error) {
    // Your error message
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
        },
        {
          title: "Use it in your page",
          description:
            "Keep the picked ID in the page that shows LocationPicker. Everything else on that page can then use it too.",
          codeLabel: "src/App.vue",
          code: () => `<script setup>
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
        },
      ],
      loadMenu: [
        {
          title: "Load the menu",
          description:
            'This gets the menu each time the picked location changes. Import it in your page and add it below LocationPicker: <Menu v-if="selectedLocationId" :selectedLocationId="selectedLocationId" />',
          codeLabel: "src/components/Menu.vue",
          code: () => `<script setup>
import { ref, watch } from "vue";

const props = defineProps(["selectedLocationId"]);
const menu = ref({ categories: [] });

async function loadMenu() {
  try {
    const response = await fetch("/api/menu?locationId=" + props.selectedLocationId); // calls your server
    if (!response.ok) throw new Error("Could not load the menu");

    menu.value = await response.json();
  } catch (error) {
    // Your error message
  }
}

watch(() => props.selectedLocationId, loadMenu, { immediate: true });
</script>

<template>
  <section>
    <!-- Access the categories list, item list for each category, and each item's name and price. -->
    <!-- Look at the endpoints in the Documentation to view the full menu structure and fields -->
  </section>
</template>`,
        },
      ],
    },
  },

  angular: {
    label: "Angular",
    icon: Shield, // stand-in until we have the logo
    backends: SEPARATE_BACKENDS,
    steps: {
      connect: [
        {
          title: "Connect your site to your server",
          description:
            "While you build, your site and your server run on two different ports. Add this file, then start your site with ng serve --proxy-config proxy.conf.json, so a call to /api/locations reaches your server. Once it's online, keep both on the same domain.",
          codeLabel: "proxy.conf.json",
          code: (_baseUrl, port) => `{
  "/api": {
    "target": "http://localhost:${port}"
  }
}`,
        },
      ],
      locationPicker: [
        {
          title: "Let visitors pick a location",
          description: `${PICK_LOCATION} When a visitor picks one, model saves its ID in your page.`,
          codeLabel: "src/app/location-picker.ts",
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
      // Your error message
    }
  }
}`,
        },
        {
          title: "Use it in your page",
          description:
            "Keep the picked ID in the page that shows LocationPicker. Everything else on that page can then use it too.",
          codeLabel: "src/app/app.ts",
          code: () => `import { Component, signal } from "@angular/core";
import { LocationPicker } from "./location-picker";

@Component({
  selector: "app-root",
  imports: [LocationPicker],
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
      loadMenu: [
        {
          title: "Load the menu",
          description:
            'This gets the menu each time the picked location changes. Add Menu to your page\'s imports, then add it below the picker: @if (selectedLocationId()) { <app-menu [selectedLocationId]="selectedLocationId()" /> }',
          codeLabel: "src/app/menu.ts",
          code: () => `import { Component, effect, input, signal } from "@angular/core";

@Component({
  selector: "app-menu",
  template: \`
    <section>
      <!-- Access the categories list, item list for each category, and each item's name and price. -->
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
      // Your error message
    }
  }
}`,
        },
      ],
    },
  },

  svelte: {
    label: "Svelte",
    icon: Flame, // stand-in until we have the logo
    backends: SEPARATE_BACKENDS,
    steps: {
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
          codeLabel: "src/lib/LocationPicker.svelte",
          code: () => `<script>
  import { onMount } from "svelte";

  let { selectedLocationId = $bindable() } = $props();
  let locations = $state([]);

  async function loadLocations() {
    try {
      const response = await fetch("/api/locations"); // calls your server
      if (!response.ok) throw new Error("Could not load locations");

      locations = await response.json();
    } catch (error) {
      // Your error message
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
        },
        {
          title: "Use it in your page",
          description:
            "Keep the picked ID in the page that shows LocationPicker. Everything else on that page can then use it too.",
          codeLabel: "src/App.svelte",
          code: () => `<script>
  import LocationPicker from "./lib/LocationPicker.svelte";

  let selectedLocationId = $state("");
</script>

<main>
  <LocationPicker bind:selectedLocationId />

  <!-- The rest of your application -->
</main>`,
        },
      ],
      loadMenu: [
        {
          title: "Load the menu",
          description:
            "This gets the menu each time the picked location changes. Import it in your page and add it below LocationPicker: {#if selectedLocationId}<Menu {selectedLocationId} />{/if}",
          codeLabel: "src/lib/Menu.svelte",
          code: () => `<script>
  let { selectedLocationId } = $props();
  let menu = $state({ categories: [] });

  async function loadMenu(locationId) {
    try {
      const response = await fetch("/api/menu?locationId=" + locationId); // calls your server
      if (!response.ok) throw new Error("Could not load the menu");

      menu = await response.json();
    } catch (error) {
      // Your error message
    }
  }

  $effect(() => {
    loadMenu(selectedLocationId);
  });
</script>

<section>
  <!-- Access the categories list, item list for each category, and each item's name and price. -->
  <!-- Look at the endpoints in the Documentation to view the full menu structure and fields -->
</section>`,
        },
      ],
    },
  },

  html: {
    label: "HTML",
    icon: CodeXml, // stand-in until we have the logo
    backends: SEPARATE_BACKENDS,
    steps: {
      // The backend serves the page, so there is nothing to connect.
      connect: [],
      locationPicker: [
        {
          title: "Add the location picker",
          description:
            "For a business with several locations, add a select to your page, then load your script below it. If there's only one location, skip this step and just add your location ID to the env file.",
          codeLabel: "index.html",
          code: () => `<select id="location-picker">
  <option value="" disabled selected>Choose a location</option>
</select>

<script src="locations.js"></script>`,
        },
        {
          title: "Load the locations",
          description:
            "This gets the locations from your server and adds each one to the select.",
          codeLabel: "locations.js",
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
    // Your error message
  }
}

loadLocations();`,
        },
      ],
      loadMenu: [
        {
          title: "Add a place for the menu",
          description:
            "Add an empty section below the location picker, then load your script after locations.js.",
          codeLabel: "index.html",
          code: () => `<section id="menu"></section>

<script src="menu.js"></script>`,
        },
        {
          title: "Load the menu",
          description:
            "This gets the menu each time a visitor picks a location.",
          codeLabel: "menu.js",
          code: () => `const menuSection = document.getElementById("menu");

async function loadMenu(selectedLocationId) {
  try {
    const response = await fetch("/api/menu?locationId=" + selectedLocationId); // calls your server
    if (!response.ok) throw new Error("Could not load the menu");

    const menu = await response.json();

    // Add each category in menu.categories to menuSection, with its items' names and prices.
    // Look at the endpoints in the Documentation to view the full menu structure and fields
  } catch (error) {
    // Your error message
  }
}

locationPicker.addEventListener("change", () => loadMenu(locationPicker.value));`,
        },
      ],
    },
  },
};
