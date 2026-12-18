import * as Sentry from "@sentry/nextjs";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { applyPlanUpgrade, isDatabaseConfigured } from "@/lib/db";
import { verifyDodoWebhook } from "@/lib/dodo";
import { normalizePlanTier } from "@/lib/plans";
import type { PlanTier } from "@/lib/types";

function resolvePlanFromProduct(productId: string | undefined): PlanTier | null {
  if (!productId) return null;
  if (productId === process.env.DODO_PRODUCT_PRO) return "pro";
  if (productId === process.env.DODO_PRODUCT_SCALE) return "scale";
  if (productId === process.env.DODO_PRODUCT_FOUNDING) return "founding";
  return null;
}

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const headers = {
    "webhook-id": req.headers.get("webhook-id") ?? "",
    "webhook-signature": req.headers.get("webhook-signature") ?? "",
    "webhook-timestamp": req.headers.get("webhook-timestamp") ?? "",
  };

  let event: Record<string, unknown>;
  try {
    event = verifyDodoWebhook(rawBody, headers);
  } catch (err) {
    Sentry.captureException(err);
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  try {
    const eventType = String(event.type ?? "");
    const data = (event.data ?? {}) as Record<string, unknown>;
    const metadata = (data.metadata ?? {}) as Record<string, unknown>;
    const customer = (data.customer ?? {}) as Record<string, unknown>;

    const clerkUserId =
      typeof metadata.clerk_user_id === "string" ? metadata.clerk_user_id : null;
    const customerEmail =
      typeof customer.email === "string" ? customer.email : null;
    const dodoCustomerId =
      typeof customer.customer_id === "string"
        ? customer.customer_id
        : typeof data.customer_id === "string"
          ? data.customer_id
          : null;

    const productCart = Array.isArray(data.product_cart)
      ? (data.product_cart[0] as Record<string, unknown> | undefined)
      : undefined;
    const productId =
      typeof data.product_id === "string"
        ? data.product_id
        : typeof productCart?.product_id === "string"
          ? productCart.product_id
          : undefined;

    if (
      eventType === "payment.succeeded" ||
      eventType === "subscription.active" ||
      eventType === "subscription.renewed"
    ) {
      const metaPlan = typeof metadata.plan === "string" ? metadata.plan : null;
      const resolvedPlan =
        metaPlan && metaPlan !== "setup"
          ? normalizePlanTier(metaPlan)
          : resolvePlanFromProduct(productId);

      if (resolvedPlan && resolvedPlan !== "free") {
        await applyPlanUpgrade({
          clerkUserId,
          email: customerEmail,
          plan: resolvedPlan,
          dodoCustomerId,
        });
      }
    } else if (
      eventType === "subscription.cancelled" ||
      eventType === "subscription.expired"
    ) {
      await applyPlanUpgrade({
        clerkUserId,
        email: customerEmail,
        plan: "free",
        dodoCustomerId,
      });
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    Sentry.captureException(err);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
