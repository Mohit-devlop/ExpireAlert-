import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";
import { computeDaysRemaining, getExpiryStatus } from "@/lib/constants";

export async function GET(req: NextRequest) {
  const ctx = await getAuthContext(req);
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const wsId = ctx.activeWorkspace.id;

  const [documents, payments, renewalTasks, unreadNotifications] = await Promise.all([
    prisma.document.findMany({
      where: { workspaceId: wsId, deletedAt: null },
      orderBy: { expiryDate: "asc" },
    }),
    prisma.recurringPayment.findMany({
      where: { workspaceId: wsId, status: "ACTIVE" },
      orderBy: { nextPaymentDate: "asc" },
    }),
    prisma.renewalTask.findMany({
      where: { document: { workspaceId: wsId, deletedAt: null } },
    }),
    prisma.notification.count({
      where: { workspaceId: wsId, userId: ctx.user.id, isRead: false, deliveryStatus: "DELIVERED" },
    }),
  ]);

  let activeDocuments = 0;
  let expiringSoon = 0;
  let expiredDocuments = 0;
  let upcomingMaturities = 0;

  const categoryCounts: Record<string, number> = { PERSONAL: 0, BUSINESS: 0, FINANCIAL: 0 };
  const urgentAttention: Array<{
    id: string;
    kind: "DOCUMENT" | "PAYMENT";
    title: string;
    subtitle: string;
    dueDate: string;
    daysRemaining: number;
    status: string;
    colorClass: string;
    href: string;
  }> = [];

  for (const d of documents) {
    categoryCounts[d.categoryGroup] = (categoryCounts[d.categoryGroup] || 0) + 1;
    const meta = getExpiryStatus(d.expiryDate, d.isPermanent);

    if (meta.status === "EXPIRED") {
      expiredDocuments += 1;
    } else if (meta.status === "URGENT" || meta.status === "UPCOMING") {
      expiringSoon += 1;
      activeDocuments += 1;
    } else {
      activeDocuments += 1;
    }

    if (
      (d.documentType.includes("FD") || d.documentType.includes("RD") || d.dateType === "MATURITY_DATE") &&
      meta.daysRemaining !== null &&
      meta.daysRemaining >= 0 &&
      meta.daysRemaining <= 60
    ) {
      upcomingMaturities += 1;
    }

    if (
      d.expiryDate &&
      !d.isPermanent &&
      meta.daysRemaining !== null &&
      meta.daysRemaining <= 30
    ) {
      urgentAttention.push({
        id: d.id,
        kind: "DOCUMENT",
        title: d.title,
        subtitle: `${d.documentType} • ${d.holderName}`,
        dueDate: d.expiryDate.toISOString(),
        daysRemaining: meta.daysRemaining,
        status: meta.status,
        colorClass: meta.colorClass,
        href: `/documents/${d.id}`,
      });
    }
  }

  let upcomingPaymentsCount = 0;
  let upcomingPaymentsTotal = 0;
  for (const p of payments) {
    const days = computeDaysRemaining(p.nextPaymentDate);
    if (days !== null && days <= 30) {
      upcomingPaymentsCount += 1;
      upcomingPaymentsTotal += p.amount;
    }
    if (days !== null && days <= 10) {
      const status = days < 0 ? "EXPIRED" : days <= 3 ? "URGENT" : "UPCOMING";
      urgentAttention.push({
        id: p.id,
        kind: "PAYMENT",
        title: p.name,
        subtitle: `${p.currency} ${p.amount.toLocaleString("en-IN")} • ${p.autoPayEnabled ? "AutoPay" : "Manual"}`,
        dueDate: p.nextPaymentDate.toISOString(),
        daysRemaining: days,
        status,
        colorClass:
          status === "EXPIRED"
            ? "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/60 dark:text-red-300"
            : status === "URGENT"
              ? "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/60 dark:text-orange-300"
              : "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300",
        href: "/autopay",
      });
    }
  }

  urgentAttention.sort((a, b) => a.daysRemaining - b.daysRemaining);

  const pendingRenewals = renewalTasks.filter((t) => t.status !== "COMPLETED").length;
  const completedRenewals = renewalTasks.filter((t) => t.status === "COMPLETED").length;

  // Monthly expiry overview (next 6 months)
  const monthlyOverview: Array<{ month: string; documents: number; payments: number }> = [];
  const now = new Date();
  for (let i = 0; i < 6; i++) {
    const mStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + i, 1));
    const mEnd = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + i + 1, 0, 23, 59, 59));
    const label = mStart.toLocaleDateString("en-US", { month: "short", year: "2-digit", timeZone: "UTC" });
    const docCount = documents.filter(
      (d) => d.expiryDate && d.expiryDate >= mStart && d.expiryDate <= mEnd
    ).length;
    const payCount = payments.filter(
      (p) => p.nextPaymentDate >= mStart && p.nextPaymentDate <= mEnd
    ).length;
    monthlyOverview.push({ month: label, documents: docCount, payments: payCount });
  }

  return NextResponse.json({
    workspace: ctx.activeWorkspace,
    kpis: {
      totalDocuments: documents.length,
      activeDocuments,
      expiringSoon,
      expiredDocuments,
      upcomingPayments: upcomingPaymentsCount,
      upcomingPaymentsTotal,
      upcomingMaturities,
      pendingRenewals,
      completedRenewals,
      unreadNotifications,
    },
    charts: {
      categoryDistribution: [
        { name: "Personal", value: categoryCounts.PERSONAL || 0 },
        { name: "Business", value: categoryCounts.BUSINESS || 0 },
        { name: "Financial", value: categoryCounts.FINANCIAL || 0 },
      ],
      monthlyOverview,
      renewalStats: {
        notStarted: renewalTasks.filter((t) => t.status === "NOT_STARTED").length,
        inProgress: renewalTasks.filter((t) => t.status === "IN_PROGRESS" || t.status === "SUBMITTED").length,
        completed: completedRenewals,
      },
    },
    urgentAttention: urgentAttention.slice(0, 10),
    upcomingPaymentsList: payments.slice(0, 5),
  });
}
