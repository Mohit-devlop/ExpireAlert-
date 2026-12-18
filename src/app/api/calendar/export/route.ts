import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";

function toIcsDate(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").slice(0, 8);
}

export async function GET(req: NextRequest) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [events, payments] = await Promise.all([
    prisma.expiryEvent.findMany({
      where: { workspaceId: ctx.activeWorkspace.id, status: { not: "COMPLETED" } },
    }),
    prisma.recurringPayment.findMany({
      where: { workspaceId: ctx.activeWorkspace.id, status: "ACTIVE" },
    }),
  ]);

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ExpireAlert AI//Deadlines//EN",
    `X-WR-CALNAME:ExpireAlert AI - ${ctx.activeWorkspace.name}`,
  ];

  for (const e of events) {
    const dt = toIcsDate(new Date(e.eventDate));
    lines.push(
      "BEGIN:VEVENT",
      `UID:event-${e.id}@expirealert.ai`,
      `DTSTART;VALUE=DATE:${dt}`,
      `SUMMARY:${e.title.replace(/[\r\n,;]/g, " ")}`,
      `DESCRIPTION:ExpireAlert AI (${e.eventType})`,
      "END:VEVENT"
    );
  }

  for (const p of payments) {
    const dt = toIcsDate(new Date(p.nextPaymentDate));
    lines.push(
      "BEGIN:VEVENT",
      `UID:payment-${p.id}@expirealert.ai`,
      `DTSTART;VALUE=DATE:${dt}`,
      `SUMMARY:Payment Due: ${p.name.replace(/[\r\n,;]/g, " ")} (${p.currency} ${p.amount})`,
      `DESCRIPTION:${p.autoPayEnabled ? "AutoPay Mandate" : "Manual Payment"} via ${p.paymentMethod}`,
      "END:VEVENT"
    );
  }

  lines.push("END:VCALENDAR");

  return new NextResponse(lines.join("\r\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="expirealert-deadlines.ics"',
    },
  });
}
