import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthContext, getRequestMeta } from "@/lib/auth";
import { advanceNextPaymentDate } from "@/lib/payments";
import { validateNoRawPaymentSecrets, writeAuditLog } from "@/lib/security";

const patchPaymentSchema = z.object({
  action: z.enum(["MARK_PAID", "UPDATE"]).default("UPDATE"),
  referenceNote: z.string().trim().max(240).optional(),
  autoPayEnabled: z.boolean().optional(),
  status: z.enum(["ACTIVE", "PAUSED", "CANCELLED"]).optional(),
  amount: z.number().positive().optional(),
  nextPaymentDate: z.string().optional(),
  reminderOffsets: z.string().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const existing = await prisma.recurringPayment.findFirst({
    where: { id, workspaceId: { in: ctx.workspaces.map((w) => w.id) } },
  });
  if (!existing) return NextResponse.json({ error: "Payment record not found" }, { status: 404 });

  const body = await req.json();
  const parsed = patchPaymentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
  }

  const d = parsed.data;
  const secretErr = validateNoRawPaymentSecrets(d.referenceNote);
  if (secretErr) return NextResponse.json({ error: secretErr }, { status: 400 });

  if (d.action === "MARK_PAID") {
    const nextDate = advanceNextPaymentDate(
      existing.nextPaymentDate,
      existing.frequency,
      existing.customIntervalDays
    );

    const [historyEntry, updatedPayment] = await prisma.$transaction([
      prisma.paymentHistory.create({
        data: {
          recurringPaymentId: existing.id,
          amount: existing.amount,
          currency: existing.currency,
          paidDate: new Date(),
          dueDate: existing.nextPaymentDate,
          paymentMethod: existing.paymentMethod,
          status: "PAID",
          referenceNote: d.referenceNote || "Marked paid by user",
          recordedBy: ctx.user.id,
        },
      }),
      prisma.recurringPayment.update({
        where: { id: existing.id },
        data: { nextPaymentDate: nextDate, status: "ACTIVE" },
      }),
    ]);

    await writeAuditLog({
      userId: ctx.user.id,
      workspaceId: existing.workspaceId,
      action: "PAYMENT_MARKED_PAID",
      entityType: "RECURRING_PAYMENT",
      entityId: existing.id,
      ...getRequestMeta(req),
      details: { amount: existing.amount, nextPaymentDate: nextDate.toISOString() },
    });

    return NextResponse.json({ payment: updatedPayment, historyEntry });
  }

  const updated = await prisma.recurringPayment.update({
    where: { id },
    data: {
      ...(d.autoPayEnabled !== undefined ? { autoPayEnabled: d.autoPayEnabled } : {}),
      ...(d.status !== undefined ? { status: d.status } : {}),
      ...(d.amount !== undefined ? { amount: d.amount } : {}),
      ...(d.nextPaymentDate !== undefined ? { nextPaymentDate: new Date(d.nextPaymentDate) } : {}),
      ...(d.reminderOffsets !== undefined ? { reminderOffsets: d.reminderOffsets } : {}),
    },
  });

  return NextResponse.json({ payment: updated });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const existing = await prisma.recurringPayment.findFirst({
    where: { id, workspaceId: { in: ctx.workspaces.map((w) => w.id) } },
  });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.recurringPayment.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
