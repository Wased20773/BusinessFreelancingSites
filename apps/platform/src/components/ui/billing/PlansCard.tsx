"use client";

import { startCheckout, switchPlan } from "@/lib/api/billing";
import { isHigherPlan, PlanKey, PLANS } from "@/lib/billing/plans";
import { BillingJson, BillingPricesJson } from "@/types/types";
import type { PlanTier } from "@business-freelancer/database/generated/prisma/enums";
import { requestError } from "@/lib/api/requestError";
import { useState } from "react";
import PlanCard from "./PlanCard";
import { toast } from "sonner";

type PlansCardProps = {
  billing: BillingJson;
  price: BillingPricesJson;
  businessId: string;
};

export default function PlansCard({
  billing,
  price,
  businessId,
}: PlansCardProps) {
  // The tier whose request is running; every button is disabled meanwhile.
  const [pendingTier, setPendingTier] = useState<PlanTier | null>(null);

  // Subscribe or take over: a new subscription through Stripe Checkout.
  async function sendToCheckout(tier: PlanTier) {
    setPendingTier(tier);

    try {
      const url = await toast
        .promise(startCheckout(businessId, tier), {
          loading: "Opening checkout...",
          success: "Redirecting to Stripe...",
          error: requestError("Failed to open checkout."),
        })
        .unwrap();

      // Leaving the page, so pendingTier stays set.
      window.location.assign(url);
    } catch (error) {
      console.error("Error starting checkout:", error);
      setPendingTier(null);
    }
  }

  // The payer confirms the upgrade or downgrade on Stripe's page,
  // which shows the prorated charge or credit before anything changes.
  async function changePlan(tier: PlanTier) {
    setPendingTier(tier);

    try {
      const url = await toast
        .promise(switchPlan(businessId, tier), {
          loading: "Opening plan change...",
          success: "Redirecting to Stripe...",
          error: requestError("Failed to open the plan change."),
        })
        .unwrap();

      // Leaving the page, so pendingTier stays set.
      window.location.assign(url);
    } catch (error) {
      console.error("Error switching plans:", error);
      setPendingTier(null);
    }
  }

  async function handlePlanClick(planKey: PlanKey) {
    if (planKey === "free") return;

    const subscription = billing.subscription;
    const isPaid = billing.planKey !== "free";

    if (!isPaid) {
      await sendToCheckout(planKey);
      return;
    }

    if (subscription?.isPayer) {
      await changePlan(planKey);
      return;
    }

    // Once the plan is set to end, any tier is allowed (same rule as the server).
    if (
      !subscription?.cancelAtPeriodEnd &&
      !isHigherPlan(planKey, billing.planKey)
    ) {
      toast.error("You can't switch to this plan.", {
        description: `Only ${subscription?.payer.name ?? "the current payer"} can keep or lower the plan. To take over, pick a higher plan.`,
      });
      return;
    }

    await sendToCheckout(planKey);
  }

  return (
    // Columns follow this box's own width (container query), not the screen,
    // so the cards stack one per row when main is narrow next to the sidebar.
    <div className="@container">
      <div className="grid gap-3 @2xl:grid-cols-2">
        {(Object.keys(PLANS) as PlanKey[]).map((planKey) => {
          const isCurrent = planKey === billing.planKey;

          return (
            <PlanCard
              key={planKey}
              planKey={planKey}
              price={planKey === "free" ? null : price.tiers[planKey]}
              isCurrent={isCurrent}
              action={
                isCurrent ? (
                  <p
                    className={`mt-5 rounded-xl py-3 text-center opacity-60 ${
                      planKey !== "free"
                        ? "bg-plan-card-button text-plan-card-button-foreground"
                        : ""
                    }`}
                  >
                    Currently Active
                  </p>
                ) : planKey !== "free" ? (
                  <button
                    type="button"
                    className={`opacity-[0.75] hover:opacity-[1] rounded-xl py-3 mt-5 outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:ring-foreground bg-plan-card-button text-plan-card-button-foreground`}
                    disabled={pendingTier !== null}
                    onClick={() => void handlePlanClick(planKey)}
                  >
                    {pendingTier === planKey ? "Working..." : "Subscribe"}
                  </button>
                ) : null
              }
            />
          );
        })}
      </div>
    </div>
  );
}
