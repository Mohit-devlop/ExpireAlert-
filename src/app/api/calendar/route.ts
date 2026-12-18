import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthContext, getRequestMeta } from "@/lib/auth";
import { writeAuditLog } from "@/lib/security";

const eventSchema = z.object({
  title: z.string().trim().min(2).max(140),
  description: z.string().trim().max(500).optional().nullable(),
  eventType: z
    .enum([
      "DOCUMENT_EXPIRY",
      "RENEWAL_DEADLINE",
      "FD_MATURITY",
      "AUTOPAY",
      "EMI",
      "SUBSCRIPTION",
      "CUSTOM",
    ])
    .default("CUSTOM"),
  eventDate: z.string().min(8),
  reminderDays: z.string().trim().default("30,15,7,3,0"),
});

export async function GET(req: NextRequest) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [events, payments, docs] = await Promise.all([
    prisma.expiryEvent.findMany({
      where: { workspaceId: ctx.activeWorkspace.id },
      orderBy: { eventDate: "asc" },
    }),
    prisma.recurringPayment.findMany({
      where: { workspaceId: ctx.activeWorkspace.id, status: "ACTIVE" },
      orderBy: { nextPaymentDate: "asc" },
    }),
    prisma.document.findMany({
      where: {
        workspaceId: ctx.activeWorkspace.id,
        deletedAt: null,
        isPermanent: false,
        expiryDate: { not: null },
      },
      select: { id: true, title: true, documentType: true, expiryDate: true, dateType: true },
    }),
  ]);

  const calendarItems = [
    ...events.map((e) => ({
      id: e.id,
      source: "EVENT" as const,
      title: e.title,
      description: e.description,
      eventType: e.eventType,
      date: e.eventDate,
      status: e.status,
      documentId: e.documentId,
      reminderDays: e.reminderDays,
    })),
    ...payments.map((p) => ({
      id: `pay-${p.id}`,
      paymentId: p.id,
      source: "PAYMENT" as const,
      title: `${p.name} (${p.currency} ${p.amount.toLocaleString("en-IN")})`,
      description: p.autoPayEnabled ? "AutoPay Mandate" : "Manual Payment Due",
      eventType: p.category === "LOAN_EMI" ? "EMI" : p.autoPayEnabled ? "AUTOPAY" : "SUBSCRIPTION",
      date: p.nextPaymentDate,
      status: p.nextPaymentDate < new Date() ? "OVERDUE" : "UPCOMING",
      documentId: null,
      reminderDays: p.reminderOffsets,
    })),
  ];

  // Ensure any document without an ExpiryEvent still appears
  const eventDocIds = new Set(events.map((e) => e.documentId).filter(Boolean));
  for (const d of docs) {
    if (!eventDocIds.has(d.id) && d.expiryDate) {
      calendarItems.push({
        id: `doc-${d.id}`,
        source: "EVENT",
        title: `${d.title} (${d.documentType})`,
        description: d.dateType,
        eventType: "DOCUMENT_EXPIRY",
        date: d.expiryDate,
        status: d.expiryDate < new Date() ? "OVERDUE" : "UPCOMING",
        documentId: d.id,
        reminderDays: "90,60,30,15,7,3,0",
      });
    }
  }

  calendarItems.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  return NextResponse.json({ items: calendarItems });
}

export async function POST(req: NextRequest) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = eventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid event" }, { status: 400 });
  }

  const eventDate = new Date(parsed.data.eventDate);
  if (Number.isNaN(eventDate.getTime())) {
    return NextResponse.json({ error: "Invalid date" }, { status: 400 });
  }

  const created = await prisma.expiryEvent.create({
    data: {
      workspaceId: ctx.activeWorkspace.id,
      userId: ctx.user.id,
      title: parsed.data.title,
      description: parsed.data.description || null,
      eventType: parsed.data.eventType,
      dateType: "EXPIRY_DATE",
      eventDate,
      reminderDays: parsed.data.reminderDays,
      status: eventDate < new Date() ? "OVERDUE" : "UPCOMING",
    },
  });

  await writeAuditLog({
    userId: ctx.user.id,
    workspaceId: ctx.activeWorkspace.id,
    action: "CALENDAR_EVENT_CREATED",
    entityType: "EXPIRY_EVENT",
    entityId: created.id,
    ...getRequestMeta(req),
  });

  return NextResponse.json({ event: created }, { status: 201 });
}
