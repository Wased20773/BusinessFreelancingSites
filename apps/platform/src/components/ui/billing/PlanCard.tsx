import type { ReactNode } from "react";
import { formatPrice } from "@/lib/billing/formatPrice";
import { PLANS, type PlanKey } from "@/lib/billing/plans";
import type { PriceJson } from "@/types/types";
import CheckInclude from "../CheckInclude";

/*
 *   One plan's card: name, price, description and what it includes, all from
 *   PLANS. The bottom button is passed in as `action`, so each page decides
 *   what it does (Stripe checkout in the workspace, sign up on the homepage).
 *   No "use client" and no state, so server and client components can both
 *   use it.
 **/
type PlanCardProps = {
  planKey: PlanKey;
  // The monthly price for a paid plan. Leave it out for Free ($0), or when
  // prices couldn't be loaded (the price line is then hidden).
  price?: PriceJson | null;
  // Adds the plan's ring (the business's current plan in the workspace).
  isCurrent?: boolean;
  action?: ReactNode;
};

export default function PlanCard({
  planKey,
  price,
  isCurrent = false,
  action,
}: PlanCardProps) {
  const plan = PLANS[planKey];
  const priceLabel =
    planKey === "free" ? "$0" : price ? `${formatPrice(price)}` : null;

  return (
    <div
      className={`hover:scale-[1.01] ${plan.tilt} transition-transform flex flex-col border p-5 rounded-2xl shadow-sm sm:p-6 border-plan-card-border bg-plan-card ${isCurrent ? "ring-2 ring-plan-card-ring" : ""}`}
    >
      {/* Heading */}
      <div className="mb-3 text-center sm:text-left">
        <h3 className={"!text-lg flex flex-col text-plan-card-title"}>
          {plan.name}
        </h3>

        <p className="text-plan-card-muted-foreground">{plan.description}</p>

        {priceLabel && (
          <p className={"text-6xl font-normal my-5 text-plan-card-title"}>
            {priceLabel}
            <span className="text-base">/month</span>
          </p>
        )}
      </div>

      {/* What it includes */}
      <div className="flex flex-col gap-2 mb-auto">
        <CheckInclude
          content={`Invite up to ${plan.limits.maxMembers} members`}
          variant={planKey === "free" ? "unchanged" : "included"}
        />
        <CheckInclude
          content={`API rate limit of ${plan.limits.rateLimit.burst} burst ${plan.limits.rateLimit.perMinute}/min`}
          variant={planKey === "free" ? "unchanged" : "included"}
        />
        <CheckInclude
          content={`Create up to ${plan.limits.maxApiKeys} API keys`}
          variant={planKey === "free" ? "unchanged" : "included"}
        />
        <CheckInclude
          content={`Allow up to ${plan.limits.maxOriginsPerKey} origins per API key`}
          variant={planKey === "free" ? "unchanged" : "included"}
        />
        <CheckInclude
          content="Synchronization feature"
          variant={plan.limits.sync ? "included" : "not-included"}
        />
      </div>

      {action}
    </div>
  );
}
