import type { BackendSlot } from "./backends";
import type { FrontendSlot } from "./frontends";

export const BP_API_KEY_NAME = "BUSINESS_PLATFORM_API_KEY";
export const WEBHOOK_SECRET_NAME = "WEBHOOK_SECRET";

export type GuideAudience = "owner" | "developer";

export const PACKAGE_MANAGERS = ["npm", "pnpm", "yarn", "bun"] as const;
export type PackageManager = (typeof PACKAGE_MANAGERS)[number];

export const SYSTEMS = ["Windows", "macOS / Linux"] as const;
export type System = (typeof SYSTEMS)[number];

export const CODE_LANGUAGES = ["JavaScript", "TypeScript"] as const;

// Depends on the package manager or system for some commands, shown as a switch.
export type CodeText =
  | string
  | Record<PackageManager, string>
  | Record<System, string>;

export type GuideCode = {
  // Shown above the code, e.g. ".env" or "Terminal" for commands. A function when it depends on the backend.
  label: string | ((port?: number) => string);
  // Gets the platform's address, so URLs are real in every environment, and the backend's port.
  code: (baseUrl: string, port?: number) => CodeText;
  // Adds a JavaScript / TypeScript switch.
  typescript?: Pick<GuideCode, "label" | "code">;
  // Hidden while JavaScript is picked.
  typescriptOnly?: boolean;
  // Hidden while another system is picked.
  windowsOnly?: boolean;
};

/** One block for both languages. Text inside types() only shows in TypeScript. */
export function withTypes(
  label: GuideCode["label"],
  typescriptLabel: GuideCode["label"],
  write: (
    types: (text: string) => string,
    baseUrl: string,
    port?: number,
  ) => string,
): GuideCode {
  return {
    label,
    code: (baseUrl, port) => write(() => "", baseUrl, port),
    typescript: {
      label: typescriptLabel,
      code: (baseUrl, port) => write((text) => text, baseUrl, port),
    },
  };
}

export type GuideStep = {
  title: string;
  description: string;
  // Each one is its own block with a copy button.
  codes?: GuideCode[];
};

// Steps the picked framework fills in, from frontends.ts and backends.ts.
export type FrameworkStep =
  | { frontend: FrontendSlot }
  | { backend: BackendSlot };

export type Guide = {
  // Also the anchor id for the sidebar.
  id: string;
  title: string;
  steps: (GuideStep | FrameworkStep)[];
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
          description: `In the dashboard, you can edit the locations information by entering "Location". There you can edit the location info or the location settings`,
        },
        {
          title: "Location settings",
          description:
            'Enable "Parking Available" if customers can park there. Disable "Location Active" to hide the location and everything in it from your website. Activate "Enable Working Hours" to show location working hours',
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
          description: `For each open day, set the normal opening and closing time under "Regular Hours".`,
        },
        {
          title: "Add special hours",
          description: `Click "Add Another" from "Special Hours" for times that differ from the usual, such as a happy hour or breakfast only time. You can give each one a title and a note.`,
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
            "Staff can view business information. Admin can add, update and delete content. Developer handles the website and API keys. Owner has full access but cant manage API Keys.",
        },
        {
          title: "Change or remove access",
          description:
            "Click a member to change their access level or remove them. Removed members lose access right away.",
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
      id: "developer-create-app",
      title: "Create Your App",
      steps: [{ frontend: "create" }, { backend: "create" }],
    },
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
          codes: [
            { label: ".env", code: () => `${BP_API_KEY_NAME}=bp_your_api_key` },
          ],
        },
        {
          title: "Add allowed origins",
          description:
            "If you call from your server, you can skip this. Otherwise, add the websites allowed to call the API, such as http://localhost:5173.",
        },
        { backend: "server" },
        { frontend: "connect" },
        { backend: "servePage" },
      ],
    },
    {
      id: "developer-locations",
      title: "Working with Locations",
      steps: [
        { frontend: "locationPicker" },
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
        { backend: "menuProxy" },
        { frontend: "loadMenu" },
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
        { backend: "caching" },
        {
          title: "Choose how long to cache it",
          description:
            "Use a higher number to make fewer calls, or a lower one to show changes sooner. Keep it at 30 minutes or less, because image links stop working after 1 hour.",
        },
        { backend: "cacheUpdates" },
        {
          title: "We cache too!",
          description:
            "We keep a copy on our side and update it when the business saves a change. Every call still counts toward the rate limit, so having your own cache helps you stay under it.",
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
            "If your site caches our responses to load faster, a change can take a while to show. With a webhook, we send your site a short message when the business saves a change. Your site clears its cache, so the next visitor sees the change right away. If your site doesn't cache anything, you don't need one.",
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
            "Copy the secret and save it in your env file, below your API key. Copy all of it, including the whsec_ at the start. It's only shown once. Your site uses it to check that a message is really from us.",
          codes: [
            {
              label: ".env",
              code: () => `${WEBHOOK_SECRET_NAME}=whsec_your_secret`,
            },
          ],
        },
        { backend: "webhookCache" },
        { backend: "webhookRoute" },
        {
          title: "Send a test",
          description:
            'Put your site online, open the webhook in API Keys, and select "Send Test". If it fails with 401, check that the secret in your env file is correct.',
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
