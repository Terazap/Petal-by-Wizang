import { NextResponse } from "next/server";
import { getOptionalSession } from "@/lib/auth";
import { ensureAppUser, isDatabaseConfigured } from "@/lib/db";
import type { AppUser } from "@/lib/types";

export async function requireApiUser(): Promise<
  | { ok: true; user: AppUser; clerkUserId: string; email: string }
  | { ok: false; response: NextResponse }
> {
  const session = await getOptionalSession();
  if (!session) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  if (!isDatabaseConfigured()) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "DATABASE_URL is not configured." },
        { status: 503 }
      ),
    };
  }

  const user = await ensureAppUser(session.clerkUserId, session.email);
  return {
    ok: true,
    user,
    clerkUserId: session.clerkUserId,
    email: session.email,
  };
}
