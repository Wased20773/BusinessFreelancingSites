import type { ApiField } from "@/data/apiReference";

export const WEBHOOK_HEADERS: ApiField[] = [
  {
    name: "X-Webhook-Timestamp",
    type: "string",
    description: "When it was sent, in seconds. Refuse it after 5 minutes.",
  },
  {
    name: "X-Webhook-Signature",
    type: "string",
    description:
      "HMAC SHA-256 of `timestamp.body` made with your secret, in hex. For 24 hours after the secret is replaced there are two, separated by a comma.",
  },
];

export const WEBHOOK_FIELDS: ApiField[] = [
  {
    name: "id",
    type: "string (UUID)",
    description: "Stays the same when we send a message again.",
  },
  { name: "version", type: "number", description: "Always 1 for now." },
  {
    name: "type",
    type: "string",
    description: "data.changed, or test for a test message.",
  },
  {
    name: "areas",
    type: "string[]",
    description:
      "What changed: business, locations, schedule, menu, contacts or socials.",
  },
  {
    name: "locationIds",
    type: "string[]",
    description:
      "The locations it may affect. Empty for the business and new locations.",
  },
  { name: "createdAt", type: "string (ISO 8601 date)" },
];

export const WEBHOOK_EXAMPLE = {
  id: "7d8f1c1e-0c1e-4c39-9b57-2a3d9e1f0a11",
  version: 1,
  type: "data.changed",
  areas: ["menu"],
  locationIds: ["3f2b8a90-5a44-4a0e-8f6e-1c2d3e4f5a6b"],
  createdAt: "2026-12-27T20:00:00.000Z",
};
