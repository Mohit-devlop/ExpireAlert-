import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthContext, getRequestMeta } from "@/lib/auth";
import {
  generateRecoveryCode,
  hashPassword,
  verifyPassword,
  writeAuditLog,
} from "@/lib/security";
import { getIntegrationStatus } from "@/lib/integrations";

const changePasswordSchema = z.object({
  action: z.enum(["CHANGE_PASSWORD", "REGENERATE_RECOVERY_CODE"]),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(8).max(128).optional(),
});

export async function GET(req: NextRequest) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [sessions, auditLogs] = await Promise.all([
    prisma.session.findMany({
      where: { userId: ctx.user.id, revokedAt: null, expiresAt: { gt: new Date() } },
      select: {
        id: true,
        userAgent: true,
        ipAddress: true,
        createdAt: true,
        expiresAt: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.auditLog.findMany({
      where: {
        OR: [{ userId: ctx.user.id }, { workspaceId: ctx.activeWorkspace.id }],
      },
      orderBy: { createdAt: "desc" },
      take: 40,
    }),
  ]);

  return NextResponse.json({
    currentSessionId: ctx.sessionId,
    sessions,
    auditLogs,
    integrations: getIntegrationStatus(),
  });
}

export async function POST(req: NextRequest) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = changePasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const meta = getRequestMeta(req);
  const user = await prisma.user.findUnique({ where: { id: ctx.user.id } });
  if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (parsed.data.action === "CHANGE_PASSWORD") {
    if (!parsed.data.currentPassword || !parsed.data.newPassword) {
      return NextResponse.json({ error: "Current and new password required" }, { status: 400 });
    }
    if (!verifyPassword(parsed.data.currentPassword, user.passwordHash)) {
      return NextResponse.json({ error: "Current password is incorrect" }, { status: 400 });
    }
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: hashPassword(parsed.data.newPassword) },
    });
    await writeAuditLog({
      userId: user.id,
      workspaceId: ctx.activeWorkspace.id,
      action: "SECURITY_PASSWORD_CHANGED",
      entityType: "USER",
      entityId: user.id,
      ...meta,
    });
    return NextResponse.json({ ok: true, message: "Password updated successfully." });
  }

  const newRecoveryCode = generateRecoveryCode();
  await prisma.user.update({
    where: { id: user.id },
    data: { recoveryCodeHash: hashPassword(newRecoveryCode) },
  });
  await writeAuditLog({
    userId: user.id,
    workspaceId: ctx.activeWorkspace.id,
    action: "SECURITY_RECOVERY_CODE_ROTATED",
    entityType: "USER",
    entityId: user.id,
    ...meta,
  });

  return NextResponse.json({ ok: true, recoveryCode: newRecoveryCode });
}

export async function DELETE(req: NextRequest) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const sessionId = req.nextUrl.searchParams.get("sessionId");
  if (!sessionId) return NextResponse.json({ error: "sessionId required" }, { status: 400 });

  await prisma.session.updateMany({
    where: { id: sessionId, userId: ctx.user.id },
    data: { revokedAt: new Date() },
  });

  await writeAuditLog({
    userId: ctx.user.id,
    workspaceId: ctx.activeWorkspace.id,
    action: "SECURITY_SESSION_REVOKED",
    entityType: "SESSION",
    entityId: sessionId,
    ...getRequestMeta(req),
  });

  return NextResponse.json({ ok: true });
}
