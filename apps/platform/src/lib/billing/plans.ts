import type { PlanTier } from "@business-freelancer/database/generated/prisma/enums";

export type PlanKey = "free" | PlanTier;

export type PlanLimits = {
  rateLimit: { burst: number; perMinute: number };
  maxMembers: number;
  maxApiKeys: number;
  maxOriginsPerKey: number;
  sync: boolean;
};

export type PlanStyles = {
  card: string;
  title: string;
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
      card: "border-gray-200 bg-white",
      title: "text-slate-800",
      current: "ring-2 ring-slate-400",
      button: "bg-gray-400 text-slate-900",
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
      card: "border-emerald-300 bg-emerald-200/40",
      title: "text-emerald-800",
      current: "ring-2 ring-emerald-500",
      button: "bg-emerald-400 text-emerald-900",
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
      card: "border-sky-300 bg-sky-200/40",
      title: "text-sky-800",
      current: "ring-2 ring-sky-500",
      button: "bg-sky-400 text-sky-900",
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
      card: "border-violet-300 bg-violet-200/40",
      title: "text-violet-800",
      current: "ring-2 ring-violet-500",
      button: "bg-violet-400 text-violet-900",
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
