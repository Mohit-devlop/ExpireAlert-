import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  checkRateLimit,
  hashPassword,
  hashToken,
  verifyPassword,
  writeAuditLog,
} from "@/lib/security";
import { getRequestMeta } from "@/lib/auth";

const resetSchema = z.object({
  token: z.string().optional(),
  email: z.string().trim().email().toLowerCase().optional(),
  recoveryCode: z.string().trim().optional(),
  newPassword: z.string().min(8, "Password must be at least 8 characters").max(128),
});

export async function POST(req: NextRequest) {
  const meta = getRequestMeta(req);
  const rl = checkRateLimit(`reset:${meta.ipAddress}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many attempts. Wait a minute." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = resetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid reset data" },
        { status: 400 }
      );
    }

    const { token, email, recoveryCode, newPassword } = parsed.data;
    let targetUserId: string | null = null;

    if (token) {
      const record = await prisma.passwordResetToken.findUnique({
        where: { tokenHash: hashToken(token) },
      });
      if (!record || record.usedAt || record.expiresAt < new Date()) {
        return NextResponse.json({ error: "Invalid or expired reset token." }, { status: 400 });
      }
      targetUserId = record.userId;
      await prisma.passwordResetToken.update({
        where: { id: record.id },
        data: { usedAt: new Date() },
      });
    } else if (email && recoveryCode) {
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user || !user.recoveryCodeHash || !verifyPassword(recoveryCode, user.recoveryCodeHash)) {
        return NextResponse.json(
          { error: "Invalid email or account recovery code." },
          { status: 400 }
        );
      }
      targetUserId = user.id;
    } else {
      return NextResponse.json(
        { error: "Provide either a reset token or your email + recovery code." },
        { status: 400 }
      );
    }

    await prisma.user.update({
      where: { id: targetUserId },
      data: { passwordHash: hashPassword(newPassword) },
    });

    // Revoke all existing sessions for security
    await prisma.session.updateMany({
      where: { userId: targetUserId, revokedAt: null },
      data: { revokedAt: new Date() },
    });

    await writeAuditLog({
      userId: targetUserId,
      action: "AUTH_PASSWORD_RESET_COMPLETED",
      entityType: "USER",
      entityId: targetUserId,
      ...meta,
    });

    return NextResponse.json({
      ok: true,
      message: "Password updated successfully. Please sign in with your new password.",
    });
  } catch (err) {
    console.error("[Reset password error]", err);
    return NextResponse.json({ error: "Password reset failed" }, { status: 500 });
  }
}
