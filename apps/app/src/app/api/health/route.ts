import { NextResponse } from "next/server";
import { isClerkConfigured } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/db";
import { isDodoConfigured } from "@/lib/dodo";

export async function GET() {
  const kvConfigured = Boolean(
    process.env.CLOUDFLARE_ACCOUNT_ID &&
      process.env.CLOUDFLARE_KV_NAMESPACE_ID &&
      process.env.CLOUDFLARE_API_TOKEN
  );

  return NextResponse.json({
    status: "ok",
    service: "petal-app",
    configured: {
      clerk: isClerkConfigured(),
      database: isDatabaseConfigured(),
      dodo: isDodoConfigured(),
      cloudflareKvSync: kvConfigured,
    },
  });
}
