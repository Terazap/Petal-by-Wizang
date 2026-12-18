import * as Sentry from "@sentry/nextjs";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/api-auth";
import {
  createApiKeyForProject,
  getProjectForUser,
  listProjectKeys,
  revokeApiKeyForUser,
} from "@/lib/db";

export async function GET(req: NextRequest) {
  const authRes = await requireApiUser();
  if (!authRes.ok) return authRes.response;

  const projectId = req.nextUrl.searchParams.get("projectId");
  if (!projectId) {
    return NextResponse.json({ error: "Missing projectId parameter." }, { status: 400 });
  }

  const project = await getProjectForUser(authRes.user.id, projectId);
  if (!project) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }

  const keys = await listProjectKeys(project.id);
  return NextResponse.json({ keys });
}

export async function POST(req: NextRequest) {
  const authRes = await requireApiUser();
  if (!authRes.ok) return authRes.response;

  try {
    const body = (await req.json()) as {
      projectId?: unknown;
      name?: unknown;
      mode?: unknown;
    };

    const projectId = typeof body.projectId === "string" ? body.projectId : "";
    const name = typeof body.name === "string" ? body.name : "Server API Key";
    const mode = body.mode === "test" ? "test" : "live";

    const project = await getProjectForUser(authRes.user.id, projectId);
    if (!project) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }

    const created = await createApiKeyForProject(authRes.user, project, name, mode);
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    Sentry.captureException(err);
    return NextResponse.json({ error: "Failed to create API key." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const authRes = await requireApiUser();
  if (!authRes.ok) return authRes.response;

  const keyId = req.nextUrl.searchParams.get("keyId");
  if (!keyId) {
    return NextResponse.json({ error: "Missing keyId parameter." }, { status: 400 });
  }

  try {
    const result = await revokeApiKeyForUser(authRes.user, keyId);
    if (!result.revoked) {
      return NextResponse.json({ error: "API key not found." }, { status: 404 });
    }
    return NextResponse.json(result);
  } catch (err) {
    Sentry.captureException(err);
    return NextResponse.json({ error: "Failed to revoke API key." }, { status: 500 });
  }
}
