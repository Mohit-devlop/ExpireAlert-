import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthContext, getRequestMeta } from "@/lib/auth";
import { validateNoRawPaymentSecrets, writeAuditLog } from "@/lib/security";
import { computeDaysRemaining } from "@/lib/constants";
import { runNotificationSweep } from "@/lib/notifications";

const paymentSchema = z.object({
  name: z.string().trim().min(2).max(120),
  category: z.enum([
    "SUBSCRIPTION",
    "OTT",
    "INTERNET_MOBILE",
    "ELECTRICITY",
    "INSURANCE",
    "LOAN_EMI",
    "CREDIT_CARD",
    "RENT",
    "MEMBERSHIP",
    "FASTAG",
    "OTHER",
  ]),
  amount: z.number().positive("Amount must be greater than 0"),
  currency: z.string().trim().default("INR"),
  frequency: z.enum([
    "DAILY",
    "WEEKLY",
    "MONTHLY",
    "QUARTERLY",
    "HALF_YEARLY",
    "YEARLY",
    "CUSTOM",
  ]),
  customIntervalDays: z.number().int().positive().optional().nullable(),
  nextPaymentDate: z.string().min(8),
  paymentMethod: z.string().trim().min(2).max(80),
  autoPayEnabled: z.boolean().default(false),
  mandateNote: z.string().trim().max(300).optional().nullable(),
  cancellationDate: z.string().optional().nullable(),
  reminderOffsets: z.string().trim().default("7,3,1,0"),
});

export async function GET(req: NextRequest) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const payments = await prisma.recurringPayment.findMany({
    where: { workspaceId: ctx.activeWorkspace.id },
    include: {
      history: {
        orderBy: { paidDate: "desc" },
        take: 3,
      },
    },
    orderBy: { nextPaymentDate: "asc" },
  });

  const enriched = payments.map((p) => ({
    ...p,
    daysUntilDue: computeDaysRemaining(p.nextPaymentDate),
  }));

  return NextResponse.json({ payments: enriched });
}

export async function POST(req: NextRequest) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = paymentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid payment fields" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const secretErr =
      validateNoRawPaymentSecrets(d.name) ||
      validateNoRawPaymentSecrets(d.paymentMethod) ||
      validateNoRawPaymentSecrets(d.mandateNote);
    if (secretErr) {
      return NextResponse.json({ error: secretErr }, { status: 400 });
    }

    const nextDate = new Date(d.nextPaymentDate);
    if (Number.isNaN(nextDate.getTime())) {
      return NextResponse.json({ error: "Invalid next payment date" }, { status: 400 });
    }

    const cancelDate = d.cancellationDate ? new Date(d.cancellationDate) : null;

    const created = await prisma.recurringPayment.create({
      data: {
        workspaceId: ctx.activeWorkspace.id,
        userId: ctx.user.id,
        name: d.name,
        category: d.category,
        amount: d.amount,
        currency: d.currency,
        frequency: d.frequency,
        customIntervalDays: d.frequency === "CUSTOM" ? d.customIntervalDays || 30 : null,
        nextPaymentDate: nextDate,
        paymentMethod: d.paymentMethod,
        autoPayEnabled: d.autoPayEnabled,
        mandateNote: d.mandateNote || null,
        cancellationDate: cancelDate && !Number.isNaN(cancelDate.getTime()) ? cancelDate : null,
        reminderOffsets: d.reminderOffsets,
        status: "ACTIVE",
      },
    });

    await writeAuditLog({
      userId: ctx.user.id,
      workspaceId: ctx.activeWorkspace.id,
      action: "PAYMENT_CREATED",
      entityType: "RECURRING_PAYMENT",
      entityId: created.id,
      ...getRequestMeta(req),
      details: { name: created.name, amount: created.amount, autoPayEnabled: created.autoPayEnabled },
    });

    runNotificationSweep(ctx.user.id).catch(() => {});

    return NextResponse.json({ payment: created }, { status: 201 });
  } catch (err) {
    console.error("[Payment create error]", err);
    return NextResponse.json({ error: "Failed to save payment" }, { status: 500 });
  }
}
