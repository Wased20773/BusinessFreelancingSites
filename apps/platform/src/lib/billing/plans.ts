import type { PlanTier } from "@business-freelancer/database/generated/prisma/enums";

export type PlanKey = "free" | PlanTier;

export type PlanLimits = {
  rateLimit: { burst: number; perMinute: number };
  maxMembers: number;
  maxApiKeys: number;
  maxOriginsPerKey: number;
  sync: boolean;
};

// Theme class names only: the colors live in the Plan Card Sets in
// app/globals.css. Write each class out in full (no `bg-plan-${key}`), or
// Tailwind won't create it.
export type PlanStyles = {
  card: string;
  title: string;
  muted: string;
  current: string;
  button: string;
  tilt: string;
};

export type Plan = {
  name: string;
  description: string;
  styles: PlanStyles;
  limits: PlanLimits;
};

// TODO(pricing): every limit number here is a placeholder.
export const PLANS: Record<PlanKey, Plan> = {
  free: {
    name: "Free",
    description: "For trying things out and small personal projects.",
    styles: {
      card: "border-plan-free-border bg-plan-free",
      title: "text-plan-free-title",
      muted: "text-plan-free-muted-foreground",
      current: "ring-2 ring-plan-free-ring",
      button: "bg-plan-free-button text-plan-free-button-foreground",
      tilt: "hover:-rotate-1",
    },
    limits: {
      rateLimit: { burst: 30, perMinute: 15 },
      maxMembers: 3,
      maxApiKeys: 1,
      maxOriginsPerKey: 3,
      sync: false,
    },
  },
  familyBusiness: {
    name: "Family Business",
    description:
      "For family-owned businesses with a small team running one website.",
    styles: {
      card: "border-plan-family-business-border bg-plan-family-business",
      title: "text-plan-family-business-title",
      muted: "text-plan-family-business-muted-foreground",
      current: "ring-2 ring-plan-family-business-ring",
      button:
        "bg-plan-family-business-button text-plan-family-business-button-foreground",
      tilt: "hover:rotate-1",
    },
    limits: {
      rateLimit: { burst: 150, perMinute: 60 },
      maxMembers: 5,
      maxApiKeys: 3,
      maxOriginsPerKey: 3,
      sync: true,
    },
  },
  localBusiness: {
    name: "Local Business",
    description:
      "For established local businesses with a bigger team and several sites or apps using the API.",
    styles: {
      card: "border-plan-local-business-border bg-plan-local-business",
      title: "text-plan-local-business-title",
      muted: "text-plan-local-business-muted-foreground",
      current: "ring-2 ring-plan-local-business-ring",
      button:
        "bg-plan-local-business-button text-plan-local-business-button-foreground",
      tilt: "hover:-rotate-1",
    },
    limits: {
      rateLimit: { burst: 400, perMinute: 180 },
      maxMembers: 15,
      maxApiKeys: 10,
      maxOriginsPerKey: 5,
      sync: true,
    },
  },
  growingBusiness: {
    name: "Growing Business",
    description:
      "Our highest limits, for businesses that are scaling: large teams, many integrations, heavy traffic.",
    styles: {
      card: "border-plan-growing-business-border bg-plan-growing-business",
      title: "text-plan-growing-business-title",
      muted: "text-plan-growing-business-muted-foreground",
      current: "ring-2 ring-plan-growing-business-ring",
      button:
        "bg-plan-growing-business-button text-plan-growing-business-button-foreground",
      tilt: "hover:rotate-1",
    },
    limits: {
      rateLimit: { burst: 1000, perMinute: 500 },
      maxMembers: 50,
      maxApiKeys: 25,
      maxOriginsPerKey: 10,
      sync: true,
    },
  },
};

// PLANS is written from lowest to highest, so its key order is the plan order.
export function isHigherPlan(plan: PlanKey, than: PlanKey): boolean {
  return (
    (Object.keys(PLANS) as PlanKey[]).indexOf(plan) >
    (Object.keys(PLANS) as PlanKey[]).indexOf(than)
  );
}

export const LOCATION_SLOTS = {
  included: 1,
  selfServeCap: 10,
};
