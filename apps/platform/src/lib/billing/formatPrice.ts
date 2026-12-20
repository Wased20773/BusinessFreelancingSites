import type { PriceJson } from "@/types/types";

/*
 *   Formats a Stripe price for display, e.g. { amount: 12, currency: "usd" }
 *   becomes "$12". Cents only show when there are some: 12.5 -> "$12.50".
 **/
export function formatPrice(price: PriceJson): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: price.currency,
    // Drops ".00" on whole amounts only, so $12.50 is never rounded.
    trailingZeroDisplay: "stripIfInteger",
  }).format(price.amount);
}
