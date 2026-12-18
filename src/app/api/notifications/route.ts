import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";
import { getIntegrationStatus } from "@/lib/integrations";
import { getSchedulerStatus } from "@/lib/notifications";

const updatePrefsSchema = z.object({
  action: z.enum(["MARK_READ", "MARK_ALL_READ", "UPDATE_PREFERENCES"]),
  notificationId: z.string().optional(),
  inAppEnabled: z.boolean().optional(),
  emailEnabled: z.boolean().optional(),
  pushEnabled: z.boolean().optional(),
  whatsappEnabled: z.boolean().optional(),
  defaultDaysBefore: z.string().trim().optional(),
  paymentDaysBefore: z.string().trim().optional(),
});

export async function GET(req: NextRequest) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [notifications, preferences, profile] = await Promise.all([
    prisma.notification.findMany({
      where: { userId: ctx.user.id, workspaceId: ctx.activeWorkspace.id },
      include: {
        document: { select: { id: true, title: true, documentType: true } },
        payment: { select: { id: true, name: true, amount: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.reminderPreference.findUnique({ where: { userId: ctx.user.id } }),
    prisma.profile.findUnique({
      where: { userId: ctx.user.id },
      select: { whatsappConsent: true, phone: true },
    }),
  ]);

  return NextResponse.json({
    notifications,
    preferences,
    whatsappConsent: Boolean(profile?.whatsappConsent),
    phone: profile?.phone || null,
    integrations: getIntegrationStatus(),
    scheduler: getSchedulerStatus(),
  });
}

export async function PATCH(req: NextRequest) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = updatePrefsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid notification request" }, { status: 400 });
  }

  const d = parsed.data;
  if (d.action === "MARK_READ" && d.notificationId) {
    await prisma.notification.updateMany({
      where: { id: d.notificationId, userId: ctx.user.id },
      data: { isRead: true, readAt: new Date() },
    });
    return NextResponse.json({ ok: true });
  }

  if (d.action === "MARK_ALL_READ") {
    await prisma.notification.updateMany({
      where: { userId: ctx.user.id, workspaceId: ctx.activeWorkspace.id, isRead: false },
      data: { isRead: true, readAt: new Date() },
    });
    return NextResponse.json({ ok: true });
  }

  const pref = await prisma.reminderPreference.upsert({
    where: { userId: ctx.user.id },
    update: {
      ...(d.inAppEnabled !== undefined ? { inAppEnabled: d.inAppEnabled } : {}),
      ...(d.emailEnabled !== undefined ? { emailEnabled: d.emailEnabled } : {}),
      ...(d.pushEnabled !== undefined ? { pushEnabled: d.pushEnabled } : {}),
      ...(d.whatsappEnabled !== undefined ? { whatsappEnabled: d.whatsappEnabled } : {}),
      ...(d.defaultDaysBefore !== undefined ? { defaultDaysBefore: d.defaultDaysBefore } : {}),
      ...(d.paymentDaysBefore !== undefined ? { paymentDaysBefore: d.paymentDaysBefore } : {}),
    },
    create: {
      userId: ctx.user.id,
      inAppEnabled: d.inAppEnabled ?? true,
      emailEnabled: d.emailEnabled ?? true,
      pushEnabled: d.pushEnabled ?? false,
      whatsappEnabled: d.whatsappEnabled ?? false,
      defaultDaysBefore: d.defaultDaysBefore ?? "90,60,30,15,7,3,0",
      paymentDaysBefore: d.paymentDaysBefore ?? "7,3,1,0",
    },
  });

  return NextResponse.json({ preferences: pref });
}
