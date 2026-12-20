"use client";

import { addPaymentMethod, removePaymentMethod } from "@/lib/api/billing";
import { requestError } from "@/lib/api/requestError";
import type { AccountPaymentMethodJson } from "@/types/types";
import { CreditCard, Link2, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type PaymentMethodsCardProps = {
  paymentMethods: AccountPaymentMethodJson[];
  // Reloads the billing data after a change.
  onChanged: () => Promise<void>;
};

export default function PaymentMethodsCard({
  paymentMethods,
  onChanged,
}: PaymentMethodsCardProps) {
  const [isAdding, setIsAdding] = useState<boolean>(false);
  const [removingId, setRemovingId] = useState<string | null>(null);

  // The card number is typed on Stripe's page, never in our app.
  async function handleAdd() {
    setIsAdding(true);

    try {
      const url = await toast
        .promise(addPaymentMethod(), {
          loading: "Opening Stripe...",
          success: "Redirecting to Stripe...",
          error: requestError("Failed to start adding a card."),
        })
        .unwrap();

      window.location.assign(url);
    } catch (error) {
      console.error("Error starting to add a card:", error);
      setIsAdding(false);
    }
  }

  async function handleRemove(paymentMethod: AccountPaymentMethodJson) {
    setRemovingId(paymentMethod.id);

    try {
      await toast
        .promise(removePaymentMethod(paymentMethod.id), {
          loading: `Removing ${paymentMethod.label}...`,
          success: `${paymentMethod.label} was removed.`,
          error: requestError("Failed to remove the payment method."),
        })
        .unwrap();

      await onChanged();
    } catch (error) {
      console.error("Error removing payment method:", error);
    } finally {
      setRemovingId(null);
    }
  }

  return (
    <section
      aria-labelledby="payment-methods-heading"
      className="rounded-2xl border border-panel-border bg-panel p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="payment-methods-heading"
            className="text-base font-semibold"
          >
            Payment methods
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Your saved cards. Pick which one pays each plan under Your
            subscriptions.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          disabled={isAdding}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-panel-divider bg-panel px-3 py-1.5 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-60 transition-opacity opacity-75 hover:opacity-100"
        >
          <Plus size={14} />
          {isAdding ? "Opening..." : "Add a card"}
        </button>
      </div>

      {paymentMethods.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">No saved cards yet.</p>
      ) : (
        <ul className="mt-3 divide-y divide-panel-border">
          {paymentMethods.map((paymentMethod) => {
            const isPayingForPlan = paymentMethod.usedBy.length > 0;

            return (
              <li
                key={paymentMethod.id}
                className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3"
              >
                {paymentMethod.type === "link" ? (
                  <Link2 size={18} className="shrink-0 text-positive-amount" />
                ) : (
                  <CreditCard size={18} className="shrink-0 text-muted-foreground" />
                )}

                <div className="min-w-0 flex-1">
                  <p className="font-medium break-all">
                    {paymentMethod.label}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {isPayingForPlan
                      ? `Pays for ${paymentMethod.usedBy.join(", ")}`
                      : "Not used by any plan"}
                    {paymentMethod.expires &&
                      ` · Expires ${paymentMethod.expires}`}
                  </p>
                </div>

                {/* A card paying for a plan can't be removed until the
                    plan switches to another card (the server checks too). */}
                <button
                  type="button"
                  onClick={() => handleRemove(paymentMethod)}
                  disabled={isPayingForPlan || removingId !== null}
                  title={
                    isPayingForPlan
                      ? "Switch the plan to another card first."
                      : undefined
                  }
                  className="shrink-0 rounded-lg border border-panel-divider bg-panel px-3 py-1.5 text-sm font-medium text-remove-card-foreground opacity-75 transition-opacity hover:opacity-100 disabled:cursor-not-allowed disabled:text-faint-foreground disabled:hover:opacity-75"
                >
                  {removingId === paymentMethod.id ? "Removing..." : "Remove"}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
