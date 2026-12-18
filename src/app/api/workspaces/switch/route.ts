import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthContext, WORKSPACE_COOKIE_NAME } from "@/lib/auth";

const switchSchema = z.object({
  workspaceId: z.string().min(1),
});

export async function POST(req: NextRequest) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = switchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "workspaceId is required" }, { status: 400 });
  }

  const target = ctx.workspaces.find((w) => w.id === parsed.data.workspaceId);
  if (!target) {
    return NextResponse.json({ error: "Forbidden workspace" }, { status: 403 });
  }

  const res = NextResponse.json({ activeWorkspace: target });
  res.cookies.set(WORKSPACE_COOKIE_NAME, target.id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  });
  return res;
}
