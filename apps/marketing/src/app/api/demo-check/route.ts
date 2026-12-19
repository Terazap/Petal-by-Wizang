import * as Sentry from "@sentry/nextjs";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const WORKER_URL =
  process.env.NEXT_PUBLIC_WORKER_URL ||
  "https://burnguard-edge.ideopark-help.workers.dev";
const DEMO_API_KEY = process.env.BG_DEMO_API_KEY;

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { email?: unknown };
    const email = typeof body.email === "string" ? body.email.trim() : "";

    if (!email || email.length > 254) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!DEMO_API_KEY) {
      return NextResponse.json(
        { error: "Demo key is not configured on this server." },
        { status: 503 }
      );
    }

    const startedAt = Date.now();
    const res = await fetch(`${WORKER_URL}/v1/check-signup`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${DEMO_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        dryRun: true,
      }),
      cache: "no-store",
    });

    const data = await res.json();
    if (!res.ok) {
      return NextResponse.json(
        { error: data?.error || "Check failed. Please try again." },
        { status: res.status }
      );
    }

    return NextResponse.json({
      ...data,
      roundTripMs: Date.now() - startedAt,
    });
  } catch (error) {
    Sentry.captureException(error);
    return NextResponse.json(
      { error: "Could not reach the email checker. Please try again." },
      { status: 502 }
    );
  }
}
