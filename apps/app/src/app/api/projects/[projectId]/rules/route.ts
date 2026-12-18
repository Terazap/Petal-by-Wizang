import * as Sentry from "@sentry/nextjs";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/api-auth";
import { getProjectForUser, normalizeRules, updateProjectConfig } from "@/lib/db";

interface RouteParams {
  params: Promise<{ projectId: string }>;
}

export async function PUT(req: NextRequest, context: RouteParams) {
  const authRes = await requireApiUser();
  if (!authRes.ok) return authRes.response;

  try {
    const { projectId } = await context.params;
    const body = (await req.json()) as {
      rules?: unknown;
      trialValueUsd?: unknown;
    };

    const existing = await getProjectForUser(authRes.user.id, projectId);
    if (!existing) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }

    const mergedRules = normalizeRules({
      ...existing.rules_json,
      ...(typeof body.rules === "object" && body.rules !== null ? body.rules : {}),
    });

    const trialValueUsd =
      typeof body.trialValueUsd === "number" ? body.trialValueUsd : existing.trial_value_usd;

    const result = await updateProjectConfig(
      authRes.user,
      projectId,
      mergedRules,
      trialValueUsd
    );

    if (!result) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }

    return NextResponse.json(result);
  } catch (err) {
    Sentry.captureException(err);
    return NextResponse.json({ error: "Failed to save project rules." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, context: RouteParams) {
  const authRes = await requireApiUser();
  if (!authRes.ok) return authRes.response;

  try {
    const { projectId } = await context.params;
    const body = (await req.json()) as { emergencyFreezeFreeTier?: unknown };
    if (typeof body.emergencyFreezeFreeTier !== "boolean") {
      return NextResponse.json(
        { error: "emergencyFreezeFreeTier (boolean) is required." },
        { status: 400 }
      );
    }

    const existing = await getProjectForUser(authRes.user.id, projectId);
    if (!existing) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }

    const result = await updateProjectConfig(authRes.user, projectId, {
      ...existing.rules_json,
      emergencyFreezeFreeTier: body.emergencyFreezeFreeTier,
    });

    return NextResponse.json(result);
  } catch (err) {
    Sentry.captureException(err);
    return NextResponse.json({ error: "Failed to toggle freeze mode." }, { status: 500 });
  }
}
