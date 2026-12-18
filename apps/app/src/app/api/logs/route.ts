import * as Sentry from "@sentry/nextjs";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/api-auth";
import { getProjectForUser, listProjectLogs } from "@/lib/db";

export async function GET(req: NextRequest) {
  const authRes = await requireApiUser();
  if (!authRes.ok) return authRes.response;

  const sp = req.nextUrl.searchParams;
  const projectId = sp.get("projectId");
  if (!projectId) {
    return NextResponse.json({ error: "Missing projectId parameter." }, { status: 400 });
  }

  try {
    const project = await getProjectForUser(authRes.user.id, projectId);
    if (!project) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }

    const logs = await listProjectLogs(project.id, {
      eventType: sp.get("eventType") ?? undefined,
      verdict: sp.get("verdict") ?? undefined,
      search: sp.get("search") ?? undefined,
      limit: Number(sp.get("limit") ?? 50),
    });

    return NextResponse.json({ logs });
  } catch (err) {
    Sentry.captureException(err);
    return NextResponse.json({ error: "Failed to load check logs." }, { status: 500 });
  }
}
