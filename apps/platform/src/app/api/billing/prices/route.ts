import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getPlanPrices } from "@/lib/billing/prices";

// GET /api/billing/prices
export async function GET(): Promise<NextResponse> {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized Access" },
        { status: 401 },
      );
    }

    // Always live from Stripe (see getPlanPrices).
    return NextResponse.json(await getPlanPrices(), { status: 200 });
  } catch (error) {
    console.error("Failed to load prices:", error);

    return NextResponse.json(
      { error: "Failed to load prices" },
      { status: 500 },
    );
  }
}
