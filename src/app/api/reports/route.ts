import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";
import { getExpiryStatus } from "@/lib/constants";

export async function GET(req: NextRequest) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const wsId = ctx.activeWorkspace.id;
  const format = req.nextUrl.searchParams.get("format");

  const [documents, payments, history, renewalTasks] = await Promise.all([
    prisma.document.findMany({
      where: { workspaceId: wsId, deletedAt: null },
      orderBy: { expiryDate: "asc" },
    }),
    prisma.recurringPayment.findMany({
      where: { workspaceId: wsId },
    }),
    prisma.paymentHistory.findMany({
      where: { recurringPayment: { workspaceId: wsId } },
      include: { recurringPayment: { select: { name: true, category: true } } },
      orderBy: { paidDate: "desc" },
    }),
    prisma.renewalTask.findMany({
      where: { document: { workspaceId: wsId, deletedAt: null } },
    }),
  ]);

  if (format === "csv") {
    const header = [
      "Title",
      "Category Group",
      "Document Type",
      "Holder Name",
      "Document Number",
      "Date Type",
      "Expiry Date",
      "Status",
    ].join(",");
    const rows = documents.map((d) => {
      const meta = getExpiryStatus(d.expiryDate, d.isPermanent);
      const cols = [
        d.title,
        d.categoryGroup,
        d.documentType,
        d.holderName,
        d.documentNumber || "",
        d.dateType,
        d.expiryDate ? d.expiryDate.toISOString().slice(0, 10) : "Permanent",
        meta.label,
      ].map((v) => `"${String(v).replace(/"/g, '""')}"`);
      return cols.join(",");
    });
    const csv = [header, ...rows].join("\n");
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="expirealert-report-${wsId}.csv"`,
      },
    });
  }

  const byStatus = { SAFE: 0, UPCOMING: 0, URGENT: 0, EXPIRED: 0, PERMANENT: 0 };
  for (const d of documents) {
    const s = getExpiryStatus(d.expiryDate, d.isPermanent).status;
    byStatus[s] += 1;
  }

  const complianceScore =
    documents.length === 0
      ? 100
      : Math.max(
          0,
          Math.round(((documents.length - byStatus.EXPIRED) / documents.length) * 100)
        );

  const paymentSpendByCategory: Record<string, number> = {};
  for (const p of payments.filter((x) => x.status === "ACTIVE")) {
    paymentSpendByCategory[p.category] = (paymentSpendByCategory[p.category] || 0) + p.amount;
  }

  return NextResponse.json({
    workspace: ctx.activeWorkspace,
    complianceScore,
    documentCount: documents.length,
    byStatus,
    renewalSummary: {
      total: renewalTasks.length,
      completed: renewalTasks.filter((t) => t.status === "COMPLETED").length,
      inProgress: renewalTasks.filter((t) => t.status === "IN_PROGRESS" || t.status === "SUBMITTED").length,
      notStarted: renewalTasks.filter((t) => t.status === "NOT_STARTED").length,
    },
    paymentSpendByCategory,
    totalActiveMonthlyCommitments: payments
      .filter((p) => p.status === "ACTIVE" && p.frequency === "MONTHLY")
      .reduce((acc, p) => acc + p.amount, 0),
    totalPaidAllTime: history.reduce((acc, h) => acc + h.amount, 0),
  });
}
