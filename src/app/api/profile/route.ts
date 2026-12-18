import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthContext, getRequestMeta } from "@/lib/auth";
import { getIntegrationStatus } from "@/lib/integrations";
import { writeAuditLog } from "@/lib/security";

const profileSchema = z.object({
  fullName: z.string().trim().min(2).max(80).optional(),
  phone: z.string().trim().max(24).optional().nullable(),
  preferredLanguage: z.enum(["en", "hi", "gu"]).optional(),
  timezone: z.string().trim().max(64).optional(),
  theme: z.enum(["light", "dark", "system"]).optional(),
  whatsappConsent: z.boolean().optional(),
  pushConsent: z.boolean().optional(),
  emailConsent: z.boolean().optional(),
});

export async function GET(req: NextRequest) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [profile, reminderPref] = await Promise.all([
    prisma.profile.findUnique({ where: { userId: ctx.user.id } }),
    prisma.reminderPreference.findUnique({ where: { userId: ctx.user.id } }),
  ]);

  return NextResponse.json({
    user: ctx.user,
    profile,
    reminderPreferences: reminderPref,
    integrations: getIntegrationStatus(),
  });
}

export async function PATCH(req: NextRequest) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid input" }, { status: 400 });
  }

  const data = parsed.data;
  const updated = await prisma.profile.upsert({
    where: { userId: ctx.user.id },
    update: {
      ...(data.fullName !== undefined ? { fullName: data.fullName } : {}),
      ...(data.phone !== undefined ? { phone: data.phone } : {}),
      ...(data.preferredLanguage !== undefined ? { preferredLanguage: data.preferredLanguage } : {}),
      ...(data.timezone !== undefined ? { timezone: data.timezone } : {}),
      ...(data.theme !== undefined ? { theme: data.theme } : {}),
      ...(data.whatsappConsent !== undefined
        ? {
            whatsappConsent: data.whatsappConsent,
            whatsappConsentAt: data.whatsappConsent ? new Date() : null,
          }
        : {}),
      ...(data.pushConsent !== undefined ? { pushConsent: data.pushConsent } : {}),
      ...(data.emailConsent !== undefined ? { emailConsent: data.emailConsent } : {}),
    },
    create: {
      userId: ctx.user.id,
      fullName: data.fullName || ctx.user.fullName,
      phone: data.phone ?? null,
      preferredLanguage: data.preferredLanguage || "en",
      timezone: data.timezone || "Asia/Kolkata",
      theme: data.theme || "system",
      whatsappConsent: Boolean(data.whatsappConsent),
      whatsappConsentAt: data.whatsappConsent ? new Date() : null,
      pushConsent: Boolean(data.pushConsent),
      emailConsent: data.emailConsent ?? true,
    },
  });

  await writeAuditLog({
    userId: ctx.user.id,
    workspaceId: ctx.activeWorkspace.id,
    action: "PROFILE_UPDATED",
    entityType: "PROFILE",
    entityId: updated.id,
    ...getRequestMeta(req),
  });

  return NextResponse.json({ profile: updated });
}
