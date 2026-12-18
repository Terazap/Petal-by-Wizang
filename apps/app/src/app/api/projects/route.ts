import * as Sentry from "@sentry/nextjs";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/api-auth";
import {
  createProjectForUser,
  getMonthlyUsageForUser,
  listUserProjects,
} from "@/lib/db";

export async function GET() {
  const authRes = await requireApiUser();
  if (!authRes.ok) return authRes.response;

  try {
    const [projects, usage] = await Promise.all([
      listUserProjects(authRes.user.id),
      getMonthlyUsageForUser(authRes.user.id),
    ]);
    return NextResponse.json({ user: authRes.user, projects, usage });
  } catch (err) {
    Sentry.captureException(err);
    return NextResponse.json({ error: "Failed to load projects." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const authRes = await requireApiUser();
  if (!authRes.ok) return authRes.response;

  try {
    const body = (await req.json()) as { name?: unknown; trialValueUsd?: unknown };
    const name = typeof body.name === "string" ? body.name : "";
    const trialValueUsd =
      typeof body.trialValueUsd === "number" ? body.trialValueUsd : 0.5;

    const created = await createProjectForUser(authRes.user, name, trialValueUsd);
    if ("error" in created) {
      return NextResponse.json({ error: created.error }, { status: 400 });
    }

    return NextResponse.json({ project: created.project }, { status: 201 });
  } catch (err) {
    Sentry.captureException(err);
    return NextResponse.json({ error: "Failed to create project." }, { status: 500 });
  }
}
