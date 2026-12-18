import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, verifyPassword, writeAuditLog } from "@/lib/security";
import {
  createUserSession,
  getRequestMeta,
  SESSION_COOKIE_NAME,
  WORKSPACE_COOKIE_NAME,
} from "@/lib/auth";
import { runNotificationSweep } from "@/lib/notifications";

const loginSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(1),
});

export async function POST(req: NextRequest) {
  const meta = getRequestMeta(req);
  const rl = checkRateLimit(`login:${meta.ipAddress}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
    }

    const { email, password } = parsed.data;
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        profile: true,
        workspaceMembers: {
          include: { workspace: true },
          orderBy: { joinedAt: "asc" },
        },
      },
    });

    if (!user || !user.isActive || !verifyPassword(password, user.passwordHash)) {
      await writeAuditLog({
        action: "AUTH_LOGIN_FAILED",
        entityType: "USER",
        ...meta,
        details: { email },
      });
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const { rawToken, expiresAt } = await createUserSession(user.id, meta);
    const defaultWs = user.workspaceMembers[0]?.workspace;

    await writeAuditLog({
      userId: user.id,
      workspaceId: defaultWs?.id ?? null,
      action: "AUTH_LOGIN",
      entityType: "USER",
      entityId: user.id,
      ...meta,
    });

    // Run notification sweep asynchronously without blocking login
    runNotificationSweep(user.id).catch((e) => console.error("[Login sweep]", e));

    const res = NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.profile?.fullName || email.split("@")[0],
      },
      activeWorkspaceId: defaultWs?.id || null,
    });

    res.cookies.set(SESSION_COOKIE_NAME, rawToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      expires: expiresAt,
    });
    if (defaultWs) {
      res.cookies.set(WORKSPACE_COOKIE_NAME, defaultWs.id, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        expires: expiresAt,
      });
    }
    return res;
  } catch (err) {
    console.error("[Login error]", err);
    return NextResponse.json({ error: "Authentication failed" }, { status: 500 });
  }
}
