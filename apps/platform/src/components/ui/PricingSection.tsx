import Link from "next/link";
import PlanCard from "@/components/ui/billing/PlanCard";
import { formatPrice } from "@/lib/billing/formatPrice";
import { LOCATION_SLOTS, PLANS, type PlanKey } from "@/lib/billing/plans";
import { getCachedPlanPrices } from "@/lib/billing/prices";
import type { BillingPricesJson } from "@/types/types";
import { FadeIn } from "../motion/FadeIn";

/*
 *   The homepage's pricing: every plan from PLANS, with prices from Stripe
 *   (cached for an hour). Server component, so it can read the prices without
 *   a login. If Stripe can't be reached, the cards still show, without prices.
 **/
export async function PricingSection() {
  let prices: BillingPricesJson | null = null;

  try {
    prices = await getCachedPlanPrices();
  } catch (error) {
    console.error("Failed to load prices for the homepage:", error);
  }

  return (
    <section
      className="@container w-full max-w-[1000px] mx-auto px-3"
      id="pricing"
    >
      <h2 className="w-fit mx-auto">Pricing</h2>
      <p className="text-center text-muted-foreground mb-5">
        Start for free. Upgrade when your business needs more.
      </p>

      {/* Columns follow the section's own width (@container), not the screen:
          1 card per row, 2 when there's room (@2xl = 42rem). */}
      <div className="grid gap-3 @2xl:grid-cols-2">
        {(Object.keys(PLANS) as PlanKey[]).map((planKey) => (
          // "grid" makes the card inside fill this grid item's full height.
          <FadeIn key={planKey} className="grid">
            <PlanCard
              planKey={planKey}
              price={planKey === "free" ? null : prices?.tiers[planKey]}
              action={
                <Link
                  href="/login"
                  className={`opacity-[0.75] hover:opacity-[1] rounded-xl py-3 mt-5 text-center font-semibold outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:ring-foreground bg-plan-card-button text-plan-card-button-foreground`}
                >
                  {planKey === "free" ? "Start for free" : "Get started"}
                </Link>
              }
            />
          </FadeIn>
        ))}
      </div>

      <FadeIn>
        <p className="text-center text-sm text-muted-foreground mt-4">
          Every business includes {LOCATION_SLOTS.included} location.
          {prices &&
            ` Extra locations are a one-time ${formatPrice(prices.locationSlot)} each.`}
        </p>
      </FadeIn>
    </section>
  );
}
