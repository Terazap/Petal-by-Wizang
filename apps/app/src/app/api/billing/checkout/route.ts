import * as Sentry from "@sentry/nextjs";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/api-auth";
import { getDodoClient, getDodoProductId, isDodoConfigured } from "@/lib/dodo";
import type { CheckoutPlanOption } from "@/lib/plans";

const VALID_PLANS = new Set<CheckoutPlanOption>(["founding", "pro", "scale", "setup"]);

export async function POST(req: NextRequest) {
  const authRes = await requireApiUser();
  if (!authRes.ok) return authRes.response;

  if (!isDodoConfigured()) {
    return NextResponse.json(
      { error: "Dodo Payments is not configured yet (missing DODO_PAYMENTS_API_KEY)." },
      { status: 503 }
    );
  }

  try {
    const body = (await req.json()) as { plan?: unknown };
    const plan = typeof body.plan === "string" ? (body.plan as CheckoutPlanOption) : "pro";
    if (!VALID_PLANS.has(plan)) {
      return NextResponse.json({ error: "Invalid plan selected." }, { status: 400 });
    }

    const productId = getDodoProductId(plan);
    if (!productId) {
      return NextResponse.json(
        { error: `Missing Dodo product ID env var for plan: ${plan}.` },
        { status: 503 }
      );
    }

    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin || "http://localhost:3001";
    const client = getDodoClient();
    const session = await client.checkoutSessions.create({
      product_cart: [{ product_id: productId, quantity: 1 }],
      customer: {
        email: authRes.email,
      },
      metadata: {
        clerk_user_id: authRes.clerkUserId,
        petal_user_id: authRes.user.id,
        plan,
      },
      return_url: `${appUrl}/billing?checkout=success&plan=${plan}`,
    });

    return NextResponse.json({
      checkoutUrl: session.checkout_url,
      sessionId: session.session_id,
    });
  } catch (err) {
    Sentry.captureException(err);
    return NextResponse.json(
      { error: "Failed to initialize Dodo checkout session." },
      { status: 500 }
    );
  }
}
