import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  getAuthContext,
  getRequestMeta,
  SESSION_COOKIE_NAME,
  WORKSPACE_COOKIE_NAME,
} from "@/lib/auth";
import { writeAuditLog } from "@/lib/security";

export async function POST(req: NextRequest) {
  const ctx = await getAuthContext(req);
  const meta = getRequestMeta(req);

  if (ctx) {
    await prisma.session.update({
      where: { id: ctx.sessionId },
      data: { revokedAt: new Date() },
    });
    await writeAuditLog({
      userId: ctx.user.id,
      workspaceId: ctx.activeWorkspace.id,
      action: "AUTH_LOGOUT",
      entityType: "SESSION",
      entityId: ctx.sessionId,
      ...meta,
    });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.delete(SESSION_COOKIE_NAME);
  res.cookies.delete(WORKSPACE_COOKIE_NAME);
  return res;
}
