import type Stripe from "stripe";
import { unstable_cache } from "next/cache";
import { PlanTier } from "@business-freelancer/database/generated/prisma/enums";
import type { BillingPricesJson, PriceJson } from "@/types/types";
import {
  getLocationSlotPriceId,
  getPriceIdForTier,
  getStripe,
} from "@/lib/billing/stripe";

// Stripe stores amounts in cents.
function toPriceJson(price: Stripe.Price): PriceJson {
  return { amount: (price.unit_amount ?? 0) / 100, currency: price.currency };
}

/*
 *   Every plan tier's price and the location slot price, straight from Stripe.
 *   Prices live in Stripe, so this always shows what Stripe will actually
 *   charge, even after a price is changed in the Stripe dashboard.
 *   Callers do their own auth check (the billing route needs a login, the
 *   homepage doesn't).
 **/
export async function getPlanPrices(): Promise<BillingPricesJson> {
  const stripe = getStripe();
  const tiers = Object.values(PlanTier);

  const [tierPrices, slotPrice] = await Promise.all([
    Promise.all(
      tiers.map((tier) => stripe.prices.retrieve(getPriceIdForTier(tier))),
    ),
    stripe.prices.retrieve(getLocationSlotPriceId()),
  ]);

  return {
    tiers: Object.fromEntries(
      tiers.map((tier, index) => [tier, toPriceJson(tierPrices[index])]),
    ) as Record<PlanTier, PriceJson>,
    locationSlot: toPriceJson(slotPrice),
  };
}

/*
 *   The same prices, cached for an hour, for public pages like the homepage,
 *   so each visit doesn't call Stripe. A price changed in Stripe shows up
 *   within the hour. The billing pages keep using getPlanPrices (always live).
 **/
export const getCachedPlanPrices = unstable_cache(
  getPlanPrices,
  ["plan-prices"],
  { revalidate: 3600, tags: ["plan-prices"] },
);
