import type { ComponentType, SVGProps } from "react";
import { Atom, FlaskConical, Triangle } from "lucide-react";
import { BP_API_KEY_NAME, type GuideStep } from "./guides";

export type FrontendSlot = "locationPicker" | "loadMenu";
export type BackendSlot = "server" | "menuProxy" | "caching" | "cacheUpdates";

export type FrameworkIcon = ComponentType<SVGProps<SVGSVGElement>>;

export type Frontend = {
  label: string;
  icon: FrameworkIcon;
  // Keys of the backends it works with, the first is the default.
  backends: string[];
  steps: Record<FrontendSlot, GuideStep[]>;
};

export type Backend = {
  label: string;
  icon: FrameworkIcon;
  // Groups the backend cards.
  language: string;
  steps: Record<BackendSlot, GuideStep[]>;
};

export const frontends: Record<string, Frontend> = {
  react: {
    label: "React",
    icon: Atom,
    backends: ["nextjs", "flask"],
    steps: {
      locationPicker: [
        {
          title: "Let visitors pick a location",
          description:
            "For a business with several locations, list them in a select, else you can skip this step and just add your location ID to the env file. When a visitor picks one, its ID is saved in your page.",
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
};

export const backends: Record<string, Backend> = {
  nextjs: {
    label: "Next.js",
    icon: Triangle, // stand-in until we have the logo
    language: "JavaScript / TypeScript",
    steps: {
      server: [
        {
          title: "Set up your server",
          description:
            "Create a proxy: a route on your own server that calls our API with your key. Your site calls the proxy, so visitors never see the key.",
          codeLabel: "app/api/locations/route.js",
          code: (baseUrl) => `export async function GET() {
  const response = await fetch("${baseUrl}/api/business/locations", {
    headers: {
      Authorization: \`Bearer \${process.env.${BP_API_KEY_NAME}}\`,
    },
  });

  return Response.json(await response.json(), { status: response.status });
}`,
        },
      ],
      menuProxy: [
        {
          title: "Get the menu from your server",
          description:
            "Create a second proxy for the menu. It takes the picked location's ID and sends it to our API as x-location-id.",
          codeLabel: "app/api/menu/route.js",
          code: (baseUrl) => `export async function GET(request) {
  const locationId = new URL(request.url).searchParams.get("locationId");

  const response = await fetch("${baseUrl}/api/business/menu", {
    headers: {
      Authorization: \`Bearer \${process.env.${BP_API_KEY_NAME}}\`,
      "x-location-id": locationId,
    },
  });

  return Response.json(await response.json(), { status: response.status });
}`,
        },
      ],
      caching: [
        {
          title: "Cache the menu for 10 seconds",
          description:
            "Add revalidate to the fetch in your menu proxy. Next.js caches the response for that many seconds and reuses it for every visitor, so your site loads faster and makes fewer calls. You can add the same line to your other proxies.",
          codeLabel: "app/api/menu/route.js",
          code: (baseUrl) => `export async function GET(request) {
  const locationId = new URL(request.url).searchParams.get("locationId");

  const response = await fetch("${baseUrl}/api/business/menu", {
    headers: {
      Authorization: \`Bearer \${process.env.${BP_API_KEY_NAME}}\`,
      "x-location-id": locationId,
    },
    next: { revalidate: 10 }, // cache the response for 10 seconds
  });

  return Response.json(await response.json(), { status: response.status });
}`,
        },
      ],
      cacheUpdates: [
        {
          title: "When changes show up",
          description:
            "A change made in the dashboard shows on your site after your cached response expires. If you don't see it right away, wait a few seconds and refresh. You may need to refresh twice.",
        },
      ],
    },
  },
  flask: {
    label: "Flask",
    icon: FlaskConical, // stand-in until we have the logo
    language: "Python",
    steps: {
      server: [
        {
          title: "Install the packages",
          description:
            "Flask runs your server, requests calls our API, and python-dotenv lets Flask read your .env file.",
          codeLabel: "Terminal",
          code: () => `pip install flask requests python-dotenv`,
        },
        {
          title: "Set up your server",
          description:
            "Create a proxy: a route on your own server that calls our API with your key. Your site calls the proxy, so visitors never see the key. Start it with flask run.",
          codeLabel: "app.py",
          code: (baseUrl) => `import os

import requests
from flask import Flask, request

app = Flask(__name__)


@app.get("/api/locations")
def get_locations():
    response = requests.get(
        "${baseUrl}/api/business/locations",
        headers={"Authorization": f"Bearer {os.environ['${BP_API_KEY_NAME}']}"},
    )

    return response.json(), response.status_code`,
        },
        {
          title: "Connect your site to Flask",
          description:
            "While you build, your site and Flask run on two different ports. In your site's dev server settings, proxy /api to http://localhost:5000, so a call to /api/locations reaches Flask. Once it's online, keep both on the same domain.",
        },
      ],
      menuProxy: [
        {
          title: "Get the menu from your server",
          description:
            "Create a second proxy for the menu. It takes the picked location's ID and sends it to our API as x-location-id.",
          codeLabel: "app.py",
          code: (baseUrl) => `@app.get("/api/menu")
def get_menu():
    response = requests.get(
        "${baseUrl}/api/business/menu",
        headers={
            "Authorization": f"Bearer {os.environ['${BP_API_KEY_NAME}']}",
            "x-location-id": request.args.get("locationId"),
        },
    )

    return response.json(), response.status_code`,
        },
      ],
      caching: [
        {
          title: "Install requests-cache",
          description:
            "Flask doesn't cache the calls you make to our API, so add a package that does.",
          codeLabel: "Terminal",
          code: () => `pip install requests-cache`,
        },
        {
          title: "Create a cached session",
          description:
            "Add this above your proxies. It caches each response for 10 seconds and reuses it for every visitor, so your site loads faster and makes fewer calls. Keep match_headers, or every location would show the same menu.",
          codeLabel: "app.py",
          code: () => `from requests_cache import CachedSession

session = CachedSession(
    backend="memory",
    expire_after=10,  # seconds
    match_headers=["x-location-id"],  # one copy per location
)`,
        },
        {
          title: "Use it in your proxies",
          description:
            "In each proxy, change requests.get to session.get. Nothing else changes.",
          codeLabel: "app.py",
          code: (baseUrl) => `response = session.get(
    "${baseUrl}/api/business/menu",
    headers={
        "Authorization": f"Bearer {os.environ['${BP_API_KEY_NAME}']}",
        "x-location-id": request.args.get("locationId"),
    },
)`,
        },
      ],
      cacheUpdates: [
        {
          title: "When changes show up",
          description:
            "A change made in the dashboard shows on your site after your cached response expires. If you don't see it right away, wait a few seconds and refresh.",
        },
      ],
    },
  },
};
