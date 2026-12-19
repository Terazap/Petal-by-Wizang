import * as Sentry from "@sentry/nextjs";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/api-auth";

const WORKER_URL =
  process.env.NEXT_PUBLIC_WORKER_URL ||
  "https://burnguard-edge.ideopark-help.workers.dev";

export async function POST(req: NextRequest) {
  const authRes = await requireApiUser();
  if (!authRes.ok) return authRes.response;

  try {
    const body = (await req.json()) as { apiKey?: unknown; email?: unknown };
    const apiKey = typeof body.apiKey === "string" ? body.apiKey.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";

    if (!apiKey.startsWith("bg_live_") && !apiKey.startsWith("bg_test_")) {
      return NextResponse.json(
        { error: "Paste a valid bg_live_... or bg_test_... project key." },
        { status: 400 }
      );
    }

    if (!email) {
      return NextResponse.json({ error: "Email is required." }, { status: 400 });
    }

    const res = await fetch(`${WORKER_URL}/v1/check-signup`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email }),
      cache: "no-store",
    });

    const data = await res.json();
    if (!res.ok) {
      return NextResponse.json(
        { error: data?.error || "Check failed. Please try again." },
        { status: res.status }
      );
    }

    return NextResponse.json(data);
  } catch (err) {
    Sentry.captureException(err);
    return NextResponse.json(
      { error: "Could not reach the check service. Please try again." },
      { status: 502 }
    );
  }
}
