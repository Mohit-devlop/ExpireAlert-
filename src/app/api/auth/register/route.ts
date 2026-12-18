import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  checkRateLimit,
  generateRecoveryCode,
  hashPassword,
  writeAuditLog,
} from "@/lib/security";
import {
  createUserSession,
  getRequestMeta,
  SESSION_COOKIE_NAME,
  WORKSPACE_COOKIE_NAME,
} from "@/lib/auth";

const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(80),
  email: z.string().trim().email("Valid email is required").toLowerCase(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128),
  phone: z.string().trim().max(24).optional(),
  preferredLanguage: z.enum(["en", "hi", "gu"]).default("en"),
});

export async function POST(req: NextRequest) {
  const meta = getRequestMeta(req);
  const rl = checkRateLimit(`register:${meta.ipAddress}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many registration attempts. Please try again shortly." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const { fullName, email, password, phone, preferredLanguage } = parsed.data;
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const recoveryCode = generateRecoveryCode();

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash: hashPassword(password),
        recoveryCodeHash: hashPassword(recoveryCode),
        role: "USER",
        lastLoginAt: new Date(),
        profile: {
          create: {
            fullName,
            phone: phone || null,
            preferredLanguage,
            emailConsent: true,
          },
        },
        reminderPreferences: {
          create: {
            inAppEnabled: true,
            emailEnabled: true,
            pushEnabled: false,
            whatsappEnabled: false,
          },
        },
      },
    });

    const personalWs = await prisma.workspace.create({
      data: {
        name: "Personal Vault",
        type: "PERSONAL",
        description: "Default personal document & renewal vault",
        ownerId: user.id,
        members: {
          create: { userId: user.id, role: "OWNER" },
        },
      },
    });

    const { rawToken, expiresAt } = await createUserSession(user.id, meta);

    await writeAuditLog({
      userId: user.id,
      workspaceId: personalWs.id,
      action: "AUTH_REGISTER",
      entityType: "USER",
      entityId: user.id,
      ...meta,
    });

    const res = NextResponse.json(
      {
        user: { id: user.id, email: user.email, fullName },
        workspace: personalWs,
        recoveryCode,
      },
      { status: 201 }
    );

    res.cookies.set(SESSION_COOKIE_NAME, rawToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      expires: expiresAt,
    });
    res.cookies.set(WORKSPACE_COOKIE_NAME, personalWs.id, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      expires: expiresAt,
    });

    return res;
  } catch (err) {
    console.error("[Register error]", err);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
