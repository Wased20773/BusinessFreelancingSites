// Made-up billing for checking the design. Turned on in billing.ts.
import type { AccountBillingJson, AccountPaymentJson } from "@/types/types";

const DAY = 24 * 60 * 60 * 1000;

const PLANS = [
  {
    id: "fake-tacos",
    name: "Tacos El Demo",
    amount: 40,
    months: 30,
  },
  {
    id: "fake-bakery",
    name: "Demo Corner Bakery",
    amount: 25,
    months: 18,
  },
  {
    id: "fake-cafe",
    name: "Demo Café",
    amount: 12.5,
    months: 9,
  },
  {
    id: "fake-deleted",
    name: null,
    amount: 12.5,
    months: 5,
  },
];

function payment(
  id: string,
  daysAgo: number,
  rest: Partial<AccountPaymentJson>,
): AccountPaymentJson {
  return {
    id,
    kind: "subscription",
    businessId: null,
    businessName: null,
    description: "",
    amount: 0,
    paidFromCredit: 0,
    currency: "usd",
    paidAt: new Date(Date.now() - daysAgo * DAY).toISOString(),
    receiptUrl: "https://example.com",
    ...rest,
  };
}

export function fakeAccountBilling(): AccountBillingJson {
  const [tacos, bakery, cafe] = PLANS;

  const payments = [
    ...PLANS.flatMap((plan, planIdx) =>
      Array.from({ length: plan.months }, (_, month) =>
        payment(`${plan.id}-${month}`, 3 + planIdx * 5 + month * 30.4, {
          businessId: plan.name && plan.id,
          businessName: plan.name,
          description:
            month === plan.months - 1 ? "New subscription" : "Monthly renewal",
          amount: plan.amount,
        }),
      ),
    ),
    payment("fake-slot-1", 45, {
      kind: "location_slot",
      businessId: tacos.id,
      businessName: tacos.name,
      description: "Location slot",
      amount: 30,
    }),
    payment("fake-slot-2", 200, {
      kind: "location_slot",
      businessId: bakery.id,
      businessName: bakery.name,
      description: "Location slot",
      amount: 30,
    }),
    payment("fake-credit", 6, {
      kind: "credit",
      businessId: bakery.id,
      businessName: bakery.name,
      description: "Credit added",
      amount: -22.4,
      receiptUrl: null,
    }),
    payment("fake-all-credit", 5, {
      businessId: cafe.id,
      businessName: cafe.name,
      description: "Monthly renewal",
      amount: 12.5,
      paidFromCredit: 12.5,
    }),
    payment("fake-part-credit", 2, {
      businessId: bakery.id,
      businessName: bakery.name,
      description: "Plan change",
      amount: 25,
      paidFromCredit: 5,
    }),
  ].sort((a, b) => b.paidAt.localeCompare(a.paidAt));

  const charged = payments
    .filter(({ kind }) => kind !== "credit")
    .reduce(
      (sum, { amount, paidFromCredit }) => sum + amount - paidFromCredit,
      0,
    );

  const inDays = (days: number) =>
    new Date(Date.now() + days * DAY).toISOString();

  return {
    subscriptions: [
      {
        businessId: tacos.id,
        businessName: "Tacos El Demo",
        tier: "growingBusiness",
        status: "active",
        currentPeriodEnd: inDays(27),
        cancelAtPeriodEnd: false,
        paymentMethodId: "fake-visa",
        isMember: true,
      },
      {
        businessId: bakery.id,
        businessName: "Demo Corner Bakery",
        tier: "localBusiness",
        status: "past_due",
        currentPeriodEnd: inDays(2),
        cancelAtPeriodEnd: false,
        paymentMethodId: "fake-mastercard",
        isMember: true,
      },
      {
        businessId: cafe.id,
        businessName: "Demo Café",
        tier: "familyBusiness",
        status: "active",
        currentPeriodEnd: inDays(15),
        cancelAtPeriodEnd: true,
        paymentMethodId: "fake-visa",
        isMember: true,
      },
      {
        businessId: "fake-removed",
        businessName: "Demo Food Truck",
        tier: "familyBusiness",
        status: "active",
        currentPeriodEnd: inDays(9),
        cancelAtPeriodEnd: true,
        paymentMethodId: "fake-visa",
        isMember: false,
      },
    ],
    payments,
    totals: [{ amount: charged, currency: "usd" }],
    credit: { amount: 4.9, currency: "usd" },
    paymentMethods: [
      {
        id: "fake-visa",
        type: "card",
        label: "Visa •••• 4242",
        expires: "04/29",
        usedBy: ["Tacos El Demo"],
      },
      {
        id: "fake-mastercard",
        type: "card",
        label: "Mastercard •••• 4444",
        expires: "11/27",
        usedBy: ["Demo Corner Bakery"],
      },
      {
        id: "fake-link",
        type: "link",
        label: "Link (demo@example.com)",
        expires: null,
        usedBy: [],
      },
    ],
  };
}
