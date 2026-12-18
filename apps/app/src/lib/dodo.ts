import DodoPayments from "dodopayments";
import { Webhook } from "standardwebhooks";
import type { CheckoutPlanOption } from "@/lib/plans";

export function isDodoConfigured(): boolean {
  return Boolean(process.env.DODO_PAYMENTS_API_KEY);
}

export function getDodoClient(): DodoPayments {
  const apiKey = process.env.DODO_PAYMENTS_API_KEY;
  if (!apiKey) {
    throw new Error("DODO_PAYMENTS_API_KEY is not configured.");
  }
  const envMode =
    process.env.DODO_PAYMENTS_ENVIRONMENT === "live_mode" ? "live_mode" : "test_mode";

  return new DodoPayments({
    bearerToken: apiKey,
    environment: envMode,
  });
}

export function getDodoProductId(plan: CheckoutPlanOption): string | null {
  const envMap: Record<CheckoutPlanOption, string | undefined> = {
    pro: process.env.DODO_PRODUCT_PRO,
    scale: process.env.DODO_PRODUCT_SCALE,
    founding: process.env.DODO_PRODUCT_FOUNDING,
    setup: process.env.DODO_PRODUCT_SETUP,
  };
  return envMap[plan]?.trim() || null;
}

export function verifyDodoWebhook(
  rawBody: string,
  headers: Record<string, string>
): Record<string, unknown> {
  const secret = process.env.DODO_PAYMENTS_WEBHOOK_KEY || process.env.DODO_WEBHOOK_SECRET;
  if (!secret) {
    throw new Error("DODO_PAYMENTS_WEBHOOK_KEY is not configured.");
  }
  const wh = new Webhook(secret);
  return wh.verify(rawBody, headers) as Record<string, unknown>;
}
