export const BP_API_KEY_NAME = "BUSINESS_PLATFORM_API_KEY";

export type GuideAudience = "owner" | "developer";

export type GuideStep = {
  title: string;
  description: string;
  // Gets the platform's address, so URLs are real in every environment.
  code?: (baseUrl: string) => string;
  // Shown above the code, e.g. ".env".
  codeLabel?: string;
};

export type Guide = {
  // Also the anchor id for the sidebar.
  id: string;
  title: string;
  steps: GuideStep[];
};

export const guides: Record<GuideAudience, Guide[]> = {
  owner: [
    {
      id: "owner-getting-started",
      title: "Getting Started",
      steps: [
        {
          title: "Sign in with Google",
          description:
            "Sign in with your Google account. There's no password to create, because Google handles the sign-in.",
        },
        {
          title: "Choose Business Owner",
          description:
            'On "What best describes you?", pick Business Owner. This only helps us understand how people use the platform and doesn\'t change your role in any business.',
        },
        {
          title: "Create your business",
          description:
            "Enter your business name and the address of your first location, then select Create Business.",
        },
        {
          title: "Enter a location's dashboard",
          description:
            "From your workspace, open Enter Dashboard at the top and choose a location. Each location has its own menu, hours, contacts and social links. This is where you manage them, anywhere and anytime.",
        },
      ],
    },
    {
      id: "owner-menu",
      title: "Build Your Menu",
      steps: [
        {
          title: "Create a category",
          description:
            "In the dashboard, open the Menu tab and create a category, such as Tacos or Drinks. The tabs are in the left sidebar on desktop. On a phone, tap the three lines at the top.",
        },
        {
          title: "Create subcategories (optional)",
          description:
            "Open a category and create a subcategory inside it. This is only recommended for keeping your menu organized, such as a Drinks category with subcategories for Sodas and Hot Drinks.",
        },
        {
          title: "Add items",
          description:
            "Inside a category or subcategory, create an item with its name, price and description. You can also add calories, an image, and a list of what it contains.",
        },
        {
          title: "Add options",
          description: `If an item comes in different sizes or versions, enable "This item has options". Each option has its own full price, which is used instead of the item's price. Your website can then list each one with its price, such as Small $3.00, Medium $4.50 and Large $5.00.`,
        },
        {
          title: "Set the order",
          description: `New categories and items are added at the bottom, so they show up last on your website. Use the reorder buttons to move them up or down. You can also reorder options inside an item, and add-ons inside "View Add-ons".`,
        },
        {
          title: "Hide it or mark it sold out",
          description: `Disable "Visible" on a category or item to hide it from your website without deleting it. If an item or option is just sold out, disable "Available" instead, so your website can still show it.`,
        },
      ],
    },
    {
      id: "owner-add-ons",
      title: "Add-ons",
      steps: [
        {
          title: "Open Add-ons",
          description:
            "Add-ons are extras that add to an item's price, such as toppings or sauces. In the dashboard, open Menu and select View Add-ons.",
        },
        {
          title: "Create a group",
          description:
            "Add-ons are sorted into groups, such as Toppings or Sauces. Select Create group and give it a name.",
        },
        {
          title: "Create add-ons",
          description:
            "Open the group's menu and select Create add-on. Give it a name and price, and optionally a description and calories. The price is the default for every item that uses it.",
        },
        {
          title: "Pick add-ons for an item",
          description:
            "Edit an item and pick the add-ons that apply. Leave an add-on's price blank to use its default, or enter a price just for this item.",
        },
        {
          title: "Vary add-ons by option (optional)",
          description:
            'Enable "Add-on prices vary by option" to give each option its own add-ons. The item needs options first. Both lists stay saved if you switch back.',
        },
        {
          title: "Hide it or mark it sold out",
          description: `Disable "Visible" on a group or add-on to hide it from your items and website. Disable "Available" if an add-on is just sold out. Items keep their add-ons either way.`,
        },
      ],
    },
    {
      id: "owner-location-hours",
      title: "Location Details and Hours",
      steps: [
        {
          title: "Edit the location's information",
          description:
            "In the dashboard, open Location and edit the Location Information: address, country, state, city and ZIP / postal code.",
        },
        {
          title: "Choose the location settings",
          description:
            'Enable "Parking Available" if customers can park there. Disable "Location Active" to hide the location and everything in it from your website.',
        },
        {
          title: "Activate business days",
          description: `In Location, find "Business Days" and select "Activate Business Days". You only do this once for each location unless you remove business days.`,
        },
        {
          title: "Set the days you're closed",
          description: `Edit the business days and check "Closed" on every day you don't open.`,
        },
        {
          title: "Add regular hours",
          description:
            "For each open day, set the normal opening and closing time under Regular Hours.",
        },
        {
          title: "Add special hours",
          description: `Click "Add Another" under Special Hours for times that differ from the usual, such as a happy hour. You can give each one a title and a note.`,
        },
        {
          title: "Show the hours",
          description: `Go back to the Location Information and check "Enable Working Hours", so your website shows its location's hours.`,
        },
      ],
    },
    {
      id: "owner-contacts-socials",
      title: "Contacts and Socials",
      steps: [
        {
          title: "Add a contact",
          description:
            "In the dashboard, open Contacts and select Create Contact. Add a phone number, an email address, or both.",
        },
        {
          title: "Pick the contact type",
          description:
            'Check "Is this a personal contact?" if it belongs to one person. Leave it unchecked if it belongs to the business.',
        },
        {
          title: "Add a social link",
          description:
            "Open Socials and select Create Social. Choose a platform and type just your profile name. The link is made for you, so open it to check that it's your account.",
        },
        {
          title: "Edit or remove",
          description:
            "Open any contact or social link to change it or delete it.",
        },
      ],
    },
    {
      id: "owner-sync",
      title: "Sync Across Locations",
      steps: [
        {
          title: "Know when to use it",
          description:
            "If your locations share content, like the same menu, sync lets you update every location at once. Sync is available on paid plans.",
        },
        {
          title: "Add to all locations",
          description:
            'When you create a category, add-on group, contact or social link, enable "Sync to all locations". Subcategories and items can sync when their category does, and add-ons when their group does.',
        },
        {
          title: "Edit once, update everywhere",
          description:
            'With "Sync to all locations" enabled, saving a change updates the copies in your other locations too. Deleting it also deletes those copies. The order is never synced, so each location keeps its own.',
        },
        {
          title: "Unsync when a location is different",
          description:
            'If one location needs something different, disable "Sync to all locations" before you save or delete. Only that location changes. Re-enabling this on an item, cateogry, social link, or contact updates all synced records to the updated record',
        },
      ],
    },
    {
      id: "owner-members",
      title: "Members and Access Levels",
      steps: [
        {
          title: "Open Members",
          description:
            "In your workspace, open Members to see everyone in the business and their access level.",
        },
        {
          title: "Add a member",
          description:
            "Select Add Member and search for their account by email address. They need to have signed in once first. New members start with Staff access. How many members you can have depends on your plan.",
        },
        {
          title: "Pick an access level",
          description:
            "Staff can view business information. Admin can add, update and delete content. Developer handles the website and API keys. Owner has full access.",
        },
        {
          title: "Change or remove access",
          description:
            "Open a member to change their access level or remove them. Removed members lose access right away.",
        },
        {
          title: "Removing the member who pays",
          description:
            "If you remove the member who pays for the plan, the business keeps the plan until the end of the paid month. They aren't charged again. To keep a paid plan after that, another member needs to subscribe in Billing, or the business moves to the Free plan. Location slots always stay with the business.",
        },
        {
          title: "Transfer ownership",
          description:
            "Only the owner can do this. Open the member and change their access level to Owner. They get full access, and yours changes to Admin.",
        },
      ],
    },
    {
      id: "owner-settings",
      title: "Business Settings",
      steps: [
        {
          title: "Open Settings",
          description:
            "In your workspace, open Settings for details that apply to the whole business.",
        },
        {
          title: "Business name",
          description:
            "Your business name is used throughout the platform. Change it here.",
        },
        {
          title: "Business image",
          description:
            "Upload an image, such as your logo, and adjust the crop.",
        },
        {
          title: "Domain",
          description:
            "The domain is your website's address. Only change it when your website's domain changes. This is not used anywhere, this is for your own records.",
        },
      ],
    },
    {
      id: "owner-billing",
      title: "Plans and Billing",
      steps: [
        {
          title: "Open Billing",
          description:
            "In your workspace, open Billing. Every business starts on the Free plan.",
        },
        {
          title: "Pick a plan",
          description:
            "Subscribe to Family Business, Local Business or Growing Business. Anyone in the business can pay for its plan.",
        },
        {
          title: "When a plan ends",
          description:
            "If the member who pays cancels the plan, leaves or is removed, the business keeps the plan until the end of the paid month. There's no refund for the unused days. After that it moves to the Free plan, unless someone in the business subscribes again.",
        },
        {
          title: "Buy location slots",
          description: `Each location needs a slot. When all slots are in use, select "Buy a slot" to make room for another location. Slots belong to the business.`,
        },
        {
          title: "Add more locations",
          description: `Once you have a free slot, open "Enter Dashboard" in your workspace and select "Create".`,
        },
        {
          title: "See what you pay for",
          description:
            "Open Billing from your account menu to see your subscriptions, saved cards and payment history across all your businesses.",
        },
      ],
    },
    {
      id: "owner-account",
      title: "Your Account and Preferences",
      steps: [
        {
          title: "Open your account",
          description:
            "In your workspace, open the account menu at the bottom of the sidebar and select Account.",
        },
        {
          title: "Change your username",
          description:
            "Your username is shown throughout the platform as your account name.",
        },
        {
          title: "Pick a theme",
          description:
            "On the same page, under Preferences, choose System, Light or Dark. This is saved on this device only.",
        },
      ],
    },
  ],
  developer: [
    {
      id: "developer-getting-started",
      title: "Getting Started",
      steps: [
        {
          title: "Get added to a business",
          description:
            "Sign in, then ask the business owner to add you as a member with the Developer access level. The business then appears in your list of businesses at /businesses.",
        },
        {
          title: "Create an API key",
          description:
            "In the business's workspace, open API Keys and create a key. Give it a name to identify it. The key is only shown once, so copy it into your env file immediately. You can name it anything; BUSINESS_PLATFORM_API_KEY is what's used in these guides.",
          codeLabel: ".env",
          code: () => `${BP_API_KEY_NAME}=bp_your_api_key`,
        },
        {
          title: "Add allowed origins",
          description:
            "If you call from your server, you can skip this. Otherwise, add the websites allowed to call the API, such as http://localhost:5173.",
        },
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
    },
    {
      id: "developer-locations",
      title: "Working with Locations",
      steps: [
        {
          title: "Let visitors pick a location",
          description:
            "For a business with several locations, list them in a select, else you can skip this step and just add your location ID to the env file. When a visitor picks one, its ID is saved in your page.",
          codeLabel: "app/components/ui/LocationPicker.jsx",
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
          codeLabel: "app/page.jsx",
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
        {
          title: "Send x-location-id",
          description: `The menu, categories, items, schedule, contacts and socials belong to one location. Send the location ID in the x-location-id header. You can view "Showing the Menu" guide to see how to build with that.`,
        },
        {
          title: "Handle inactive locations",
          description:
            'Each location has an "isActive" field. When the business disables it, the location is left out of the locations list, and any call using its ID returns a 404. Make sure your site handles that.',
        },
      ],
    },
    {
      id: "developer-menu",
      title: "Showing the Menu",
      steps: [
        {
          title: "Know the shape",
          description:
            "/api/business/menu returns top-level categories with their items and subcategories, and each subcategory with its own items. It also includes the items options, if any, and its add-ons, unless it varies by options. Everything is already sorted by order, and anything the business hides is left out.",
        },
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
        {
          title: "Load the menu",
          description:
            "This gets the menu each time the picked location changes. Add it to your page below LocationPicker: {selectedLocationId && <Menu selectedLocationId={selectedLocationId} />}",
          codeLabel: "app/components/ui/Menu.jsx",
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
        {
          title: "Items vs Options",
          description:
            "If an item has options, such as sizes or variants, the chosen option's price is used and the item's own price is null. If it has none, use the item's price. Prices are sent as text, so turn them into numbers before adding them up.",
        },
        {
          title: "How Add-ons Work",
          description:
            "Add-ons are extras, like toppings, sorted into addOnGroups. Their prices are added on top of the item's or option's price. If add-ons vary by option, the item's add-ons list is empty and each option has its own.",
        },
        {
          title: "Show what's sold out",
          description: `Items, options and add-ons have an "isAvailable" field. They still show up in the response when it's false, so you can show them as sold out or currently unavailable.`,
        },
        {
          title: "Don't store image links to storage",
          description:
            "Image fields are signed links that expire 1 hour after the response. Use them directly in <img src> and fetch the data again instead of saving them.",
        },
        {
          title: "Downloading Business JSON",
          description: `You can download the business data into a JSON file ready to use inside of "API References" from the workspace. This is only for testing local developement. As stated before, doing this will also provide image fields which will expire in 1 hour.`,
        },
        {
          title: "Fetch one category or item",
          description:
            "Use /api/business/categories/{id} or /api/business/menu/items/{id} when a page only needs part of the menu.",
        },
        {
          title: "Fetching other data",
          description:
            "Check out the documentation page where we list out all the public endpoints, their response fields, and an example response. You can also find what each error response means to us at the very bottom of the list.",
        },
      ],
    },
    {
      id: "developer-api-keys",
      title: "Managing API Keys",
      steps: [
        {
          title: "Edit a key",
          description:
            "Open API Keys and select a key to change its name, enable or disable it, or edit its allowed origins.",
        },
        {
          title: "Disable a key",
          description:
            'Disable "API Key Active" in its settings to stop a key from working without deleting it.',
        },
        {
          title: "Replace a leaked key",
          description:
            "Create a new key, put it in your env file, then delete the old one.",
        },
        {
          title: "Delete a key",
          description:
            "Deleting a key can't be undone, and any site still using it stops working right away. Add a new key to your site first.",
        },
      ],
    },
    {
      id: "developer-caching",
      title: "Caching (Recommended)",
      steps: [
        {
          title: "Save the menu for 10 seconds",
          description:
            "Add revalidate to the fetch in your menu proxy. Next.js keeps the answer for that many seconds and reuses it for every visitor, so your site loads faster and makes fewer calls. You can add the same line to your other proxies.",
          codeLabel: "app/api/menu/route.js",
          code: (baseUrl) => `export async function GET(request) {
  const locationId = new URL(request.url).searchParams.get("locationId");

  const response = await fetch("${baseUrl}/api/business/menu", {
    headers: {
      Authorization: \`Bearer \${process.env.${BP_API_KEY_NAME}}\`,
      "x-location-id": locationId,
    },
    next: { revalidate: 10 }, // keep the answer for 10 seconds
  });

  return Response.json(await response.json(), { status: response.status });
}`,
        },
        {
          title: "Choose how long to keep it",
          description:
            "Use a higher number to make fewer calls, or a lower one to show changes sooner. Keep it at 30 minutes or less, because image links stop working after 1 hour.",
        },
        {
          title: "When changes show up",
          description:
            "A change made in the dashboard shows on your site after your saved answer expires. If you don't see it right away, wait a few seconds and refresh. You may need to refresh twice. To show changes right away, see the Webhooks guide.",
        },
        {
          title: "We cache too!",
          description:
            "We keep a copy on our side and update it when the business saves a change. Every call still counts toward the rate limit, so keeping your own copy helps you stay under it.",
        },
      ],
    },
    {
      id: "developer-webhooks",
      title: "Webhooks",
      steps: [
        {
          title: "What a webhook does",
          description:
            "When the business saves a change, we send your site a short message. Your site clears its saved answers, so the next visitor sees the change right away. It's optional, and works with any server.",
        },
        {
          title: "Does your site have a server?",
          description:
            "Webhooks need a server to receive the message. A site made only of files, such as one on S3 with CloudFront, can't use them. Call our API from the browser instead, and each visit gets the newest data. Add your site to the key's \"Allowed Origins\" first.",
        },
        {
          title: "Create a webhook",
          description:
            'Open API Keys and select "Create Webhook". Enter a name and the address on your site that will receive the message, for example https://example.com/api/webhook.',
        },
        {
          title: "Save the secret",
          description:
            "Copy the secret and save it in your project's env file. It's only shown once. Your site uses it to check that a message is really from us.",
          codeLabel: ".env.local",
          code: () => `WEBHOOK_SECRET=whsec_your_secret`,
        },
        {
          title: "Add the check",
          description:
            "Copy this into your project. It refuses messages that aren't from us, were changed, or are older than 5 minutes. It works in any JavaScript framework.",
          codeLabel: "webhook-check.js",
          code: () => `import { createHmac, timingSafeEqual } from "node:crypto";

export function isFromPlatform(body, timestamp, signatures) {
  const isRecent = Math.abs(Date.now() / 1000 - Number(timestamp)) < 300;
  if (!isRecent || !signatures) return false;

  const expected = createHmac("sha256", process.env.WEBHOOK_SECRET)
    .update(\`\${timestamp}.\${body}\`)
    .digest();

  // There are two signatures for a day after the secret is replaced.
  return signatures.split(",").some((signature) => {
    const received = Buffer.from(signature, "hex");

    return (
      received.length === expected.length && timingSafeEqual(received, expected)
    );
  });
}`,
        },
        {
          title: "Clear your saved answers",
          description:
            "If you use getData from the Caching guide, add this function next to it, in the same file.",
          codeLabel: "JavaScript",
          code: () => `export function clearSaved() {
  for (const key in saved) delete saved[key];
}`,
        },
        {
          title: "Receive the message",
          description:
            "Add a route at the address you entered. This example uses Express. In another framework, only the lines that read the request change. Pass the body to the check exactly as it arrived, before turning it into JSON.",
          codeLabel: "Express",
          code: () => `app.post(
  "/api/webhook",
  express.text({ type: "application/json" }),
  (req, res) => {
    const timestamp = req.get("x-webhook-timestamp");
    const signatures = req.get("x-webhook-signature");

    if (!isFromPlatform(req.body, timestamp, signatures)) {
      return res.status(401).send("Invalid signature");
    }

    clearSaved();
    res.send("OK");
  },
);`,
        },
        {
          title: "Using Next.js?",
          description:
            'If you use revalidate instead of getData, add the same tag to every fetch: next: { revalidate: 300, tags: ["business-platform"] }. Then add this route, which clears everything with that tag.',
          codeLabel: "app/api/webhook/route.js",
          code: () => `import { revalidateTag } from "next/cache";
import { isFromPlatform } from "@/webhook-check"; // where you saved the check

export async function POST(request) {
  const body = await request.text();
  const timestamp = request.headers.get("x-webhook-timestamp");
  const signatures = request.headers.get("x-webhook-signature");

  if (!isFromPlatform(body, timestamp, signatures)) {
    return new Response("Invalid signature", { status: 401 });
  }

  revalidateTag("business-platform", { expire: 0 });

  return new Response("OK");
}`,
        },
        {
          title: "Send a test",
          description:
            'Put your site online, open the webhook in API Keys, and select "Send Test". If it fails with 401, check that the secret in your env file is correct.',
        },
        {
          title: "Keep answers longer",
          description:
            "With a webhook, you can keep your saved answers for 5 minutes instead of 10 seconds. Don't remove the time limit: it covers a message that never arrives.",
        },
        {
          title: "Is your site on several servers?",
          description:
            "getData keeps answers in one server's memory, and a message only reaches one server. Keep the 10 seconds, or save your answers somewhere shared, such as Redis.",
        },
        {
          title: "Replace a leaked secret",
          description:
            'Open the webhook and select "Replace Secret", then update your env file. The old secret keeps working for 24 hours.',
        },
      ],
    },
  ],
};
