import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import nodemailer from "nodemailer";
import { prisma } from "@/lib/prisma";
import {
  checkRateLimit,
  generateRandomToken,
  hashToken,
  writeAuditLog,
} from "@/lib/security";
import { getIntegrationStatus } from "@/lib/integrations";
import { getRequestMeta } from "@/lib/auth";

const forgotSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
});

export async function POST(req: NextRequest) {
  const meta = getRequestMeta(req);
  const rl = checkRateLimit(`forgot:${meta.ipAddress}`, 8, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many reset requests. Please wait." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = forgotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Valid email is required." }, { status: 400 });
    }

    const { email } = parsed.data;
    const integrations = getIntegrationStatus();
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      return NextResponse.json({
        ok: true,
        emailConfigured: integrations.email.configured,
        message: integrations.email.configured
          ? "If an account exists for that email, a reset link has been sent."
          : "SMTP email provider is not configured on this server. Use your Account Recovery Code on the reset page.",
      });
    }

    const rawToken = generateRandomToken(24);
    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash: hashToken(rawToken),
        expiresAt: new Date(Date.now() + 30 * 60_000),
      },
    });

    await writeAuditLog({
      userId: user.id,
      action: "AUTH_PASSWORD_RESET_REQUEST",
      entityType: "USER",
      entityId: user.id,
      ...meta,
    });

    const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/reset-password?token=${rawToken}`;

    if (integrations.email.configured) {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: Number(process.env.SMTP_PORT || 587) === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
      await transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: email,
        subject: "ExpireAlert AI — Password Reset Request",
        text: `Use this link within 30 minutes to reset your ExpireAlert AI password:\n\n${resetUrl}`,
      });

      return NextResponse.json({
        ok: true,
        emailConfigured: true,
        message: "Password reset link sent to your email address.",
      });
    }

    // Honest behavior when SMTP is not configured
    return NextResponse.json({
      ok: true,
      emailConfigured: false,
      message:
        "SMTP email provider is not configured (set SMTP_* in .env). You can still reset your password using your Account Recovery Code on the Reset Password page.",
    });
  } catch (err) {
    console.error("[Forgot password error]", err);
    return NextResponse.json({ error: "Unable to process reset request" }, { status: 500 });
  }
}
