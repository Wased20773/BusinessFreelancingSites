import type { PlanTier } from "@business-freelancer/database/generated/prisma/enums";

export type PlanKey = "free" | PlanTier;

export type PlanLimits = {
  rateLimit: { burst: number; perMinute: number };
  maxMembers: number;
  maxApiKeys: number;
  maxWebhooks: number;
  maxOriginsPerKey: number;
  sync: boolean;
};

export type Plan = {
  name: string;
  description: string;
  // The card's hover tilt. Every plan shares one look (the Plan Card Set in
  // app/globals.css); only the tilt direction alternates.
  tilt: string;
  limits: PlanLimits;
};

// TODO(pricing): every limit number here is a placeholder.
export const PLANS: Record<PlanKey, Plan> = {
  free: {
    name: "Free",
    description: "For trying things out and small personal projects.",
    tilt: "hover:-rotate-1",
    limits: {
      rateLimit: { burst: 30, perMinute: 15 },
      maxMembers: 3,
      maxApiKeys: 1,
      maxWebhooks: 1,
      maxOriginsPerKey: 3,
      sync: false,
    },
  },
  familyBusiness: {
    name: "Family Business",
    description:
      "For family-owned businesses with a small team running one website.",
    tilt: "hover:rotate-1",
    limits: {
      rateLimit: { burst: 150, perMinute: 60 },
      maxMembers: 5,
      maxApiKeys: 3,
      maxWebhooks: 3,
      maxOriginsPerKey: 3,
      sync: true,
    },
  },
  localBusiness: {
    name: "Local Business",
    description:
      "For established local businesses with a bigger team and several sites or apps using the API.",
    tilt: "hover:-rotate-1",
    limits: {
      rateLimit: { burst: 400, perMinute: 180 },
      maxMembers: 15,
      maxApiKeys: 10,
      maxWebhooks: 10,
      maxOriginsPerKey: 5,
      sync: true,
    },
  },
  growingBusiness: {
    name: "Growing Business",
    description:
      "Our highest limits, for businesses that are scaling: large teams, many integrations, heavy traffic.",
    tilt: "hover:rotate-1",
    limits: {
      rateLimit: { burst: 1000, perMinute: 500 },
      maxMembers: 50,
      maxApiKeys: 25,
      maxWebhooks: 25,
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
