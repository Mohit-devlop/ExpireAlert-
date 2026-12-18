"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { CategoryDonutChart, MonthlyBarChart } from "@/components/Charts";
import {
  FileText,
  CheckCircle2,
  Clock,
  AlertTriangle,
  CreditCard,
  Landmark,
  Sparkles,
  CheckSquare,
  ArrowRight,
  RefreshCw,
} from "lucide-react";

interface DashboardData {
  workspace: { id: string; name: string; type: string; memberRole: string };
  kpis: {
    totalDocuments: number;
    activeDocuments: number;
    expiringSoon: number;
    expiredDocuments: number;
    upcomingPayments: number;
    upcomingPaymentsTotal: number;
    upcomingMaturities: number;
    pendingRenewals: number;
    completedRenewals: number;
    unreadNotifications: number;
  };
  charts: {
    categoryDistribution: Array<{ name: string; value: number }>;
    monthlyOverview: Array<{ month: string; documents: number; payments: number }>;
    renewalStats: { notStarted: number; inProgress: number; completed: number };
  };
  urgentAttention: Array<{
    id: string;
    kind: "DOCUMENT" | "PAYMENT";
    title: string;
    subtitle: string;
    dueDate: string;
    daysRemaining: number;
    status: string;
    colorClass: string;
    href: string;
  }>;
  upcomingPaymentsList: Array<{
    id: string;
    name: string;
    amount: number;
    currency: string;
    nextPaymentDate: string;
    autoPayEnabled: boolean;
    paymentMethod: string;
  }>;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [sweepMsg, setSweepMsg] = useState<string | null>(null);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/dashboard", { cache: "no-store" });
      if (res.ok) {
        setData(await res.json());
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const triggerSweep = async () => {
    setSweepMsg("Running notification check...");
    const res = await fetch("/api/jobs/run-notifications", { method: "POST" });
    if (res.ok) {
      const out = await res.json();
      setSweepMsg(
        `Checked ${out.checkedDocuments} docs & ${out.checkedPayments} payments — ${out.createdCount} new alert(s) queued.`
      );
      fetchDashboard();
    } else {
      setSweepMsg("Failed to run notification job.");
    }
  };

  return (
    <AppShell
      title="Command Dashboard"
      subtitle={data ? `${data.workspace.name} • ${data.workspace.type} Workspace` : "Overview"}
      actions={
        <button onClick={triggerSweep} className="btn-secondary py-1.5 px-3 text-xs">
          <RefreshCw className="h-3.5 w-3.5" />
          Run Alert Sweep
        </button>
      }
    >
      {sweepMsg && (
        <div className="mb-4 rounded-lg border border-cyanbrand-500/30 bg-cyanbrand-500/10 px-4 py-2.5 text-xs font-medium text-cyanbrand-700 dark:text-cyanbrand-300">
          {sweepMsg}
        </div>
      )}

      {loading || !data ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="card-surface p-5 h-24 animate-pulse bg-slate-200/50 dark:bg-navy-800/50" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {/* 8 KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                label: "Total Documents",
                value: data.kpis.totalDocuments,
                icon: FileText,
                tone: "text-electric-500 bg-electric-500/10",
                href: "/documents",
              },
              {
                label: "Active Documents",
                value: data.kpis.activeDocuments,
                icon: CheckCircle2,
                tone: "text-emerald-600 bg-emerald-500/10",
                href: "/documents",
              },
              {
                label: "Expiring Soon (≤30d)",
                value: data.kpis.expiringSoon,
                icon: Clock,
                tone: "text-amber-600 bg-amber-500/10",
                href: "/documents?status=URGENT",
              },
              {
                label: "Expired Documents",
                value: data.kpis.expiredDocuments,
                icon: AlertTriangle,
                tone: "text-red-600 bg-red-500/10",
                href: "/documents?status=EXPIRED",
              },
              {
                label: "Upcoming Payments (30d)",
                value: data.kpis.upcomingPayments,
                sub: `₹${data.kpis.upcomingPaymentsTotal.toLocaleString("en-IN")}`,
                icon: CreditCard,
                tone: "text-cyanbrand-600 bg-cyanbrand-500/10",
                href: "/autopay",
              },
              {
                label: "Upcoming FD/RD Maturities",
                value: data.kpis.upcomingMaturities,
                icon: Landmark,
                tone: "text-indigo-600 bg-indigo-500/10",
                href: "/documents?categoryGroup=FINANCIAL",
              },
              {
                label: "Pending Renewals",
                value: data.kpis.pendingRenewals,
                icon: Sparkles,
                tone: "text-orange-600 bg-orange-500/10",
                href: "/renewals",
              },
              {
                label: "Completed Renewals",
                value: data.kpis.completedRenewals,
                icon: CheckSquare,
                tone: "text-emerald-600 bg-emerald-500/10",
                href: "/renewals",
              },
            ].map((kpi) => {
              const Icon = kpi.icon;
              return (
                <Link
                  key={kpi.label}
                  href={kpi.href}
                  className="card-surface p-4 sm:p-5 hover:border-electric-500/40 transition block"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {kpi.label}
                    </span>
                    <div className={`rounded-lg p-2 ${kpi.tone}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-2xl font-bold text-slate-900 dark:text-white">
                      {kpi.value}
                    </span>
                    {kpi.sub && (
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        ({kpi.sub})
                      </span>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Urgent Attention Required + Upcoming Payments */}
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 card-surface p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold">Urgent Attention Required</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Green: Safe • Yellow: Upcoming • Orange: Urgent (≤15d) • Red: Expired/Overdue
                  </p>
                </div>
                <Link href="/documents" className="text-xs font-semibold text-electric-500 hover:underline">
                  View all →
                </Link>
              </div>

              {data.urgentAttention.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-200 dark:border-slate-700 p-8 text-center text-sm text-slate-500">
                  All clear — no urgent expiries or overdue payments in the next 30 days.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {data.urgentAttention.map((item) => (
                    <Link
                      key={`${item.kind}-${item.id}`}
                      href={item.href}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 dark:border-slate-800 p-3 hover:bg-slate-50 dark:hover:bg-navy-800/70 transition"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 dark:bg-navy-800 dark:text-slate-300">
                            {item.kind}
                          </span>
                          <span className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                            {item.title}
                          </span>
                        </div>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {item.subtitle} • Due{" "}
                          {new Date(item.dueDate).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-md border px-2.5 py-1 text-[11px] font-semibold ${item.colorClass}`}
                      >
                        {item.daysRemaining < 0
                          ? `Overdue ${Math.abs(item.daysRemaining)}d`
                          : item.daysRemaining === 0
                            ? "Due Today"
                            : `${item.daysRemaining}d left`}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-5 card-surface p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold">Upcoming Payment Overview</h2>
                <Link href="/autopay" className="text-xs font-semibold text-electric-500 hover:underline">
                  AutoPay Manager →
                </Link>
              </div>
              {data.upcomingPaymentsList.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-200 dark:border-slate-700 p-8 text-center text-sm text-slate-500">
                  No active recurring payments yet.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {data.upcomingPaymentsList.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between rounded-xl border border-slate-200/80 dark:border-slate-800 p-3"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium">{p.name}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {new Date(p.nextPaymentDate).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                          })}{" "}
                          • {p.paymentMethod}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-sm font-bold">
                          {p.currency} {p.amount.toLocaleString("en-IN")}
                        </div>
                        <span
                          className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                            p.autoPayEnabled
                              ? "bg-cyanbrand-500/15 text-cyanbrand-600 dark:text-cyanbrand-400"
                              : "bg-slate-100 text-slate-600 dark:bg-navy-800 dark:text-slate-400"
                          }`}
                        >
                          {p.autoPayEnabled ? "AutoPay On" : "Manual"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <Link href="/assistant" className="btn-secondary w-full text-xs">
                Ask ExpireAlert Assistant <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Visual Charts Row */}
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="card-surface p-5 space-y-4">
              <h2 className="text-base font-semibold">Document Category Distribution</h2>
              <CategoryDonutChart data={data.charts.categoryDistribution} />
            </div>

            <div className="card-surface p-5 space-y-4">
              <h2 className="text-base font-semibold">6-Month Expiry & Payment Overview</h2>
              <MonthlyBarChart data={data.charts.monthlyOverview} />
            </div>

            <div className="card-surface p-5 space-y-4">
              <h2 className="text-base font-semibold">Renewal Completion Statistics</h2>
              <div className="space-y-3 pt-2">
                {[
                  {
                    label: "Completed",
                    count: data.charts.renewalStats.completed,
                    color: "bg-emerald-500",
                  },
                  {
                    label: "In Progress / Submitted",
                    count: data.charts.renewalStats.inProgress,
                    color: "bg-electric-500",
                  },
                  {
                    label: "Not Started",
                    count: data.charts.renewalStats.notStarted,
                    color: "bg-amber-500",
                  },
                ].map((row) => {
                  const total =
                    data.charts.renewalStats.completed +
                    data.charts.renewalStats.inProgress +
                    data.charts.renewalStats.notStarted;
                  const pct = total > 0 ? Math.round((row.count / total) * 100) : 0;
                  return (
                    <div key={row.label} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-600 dark:text-slate-300">{row.label}</span>
                        <span className="font-semibold">
                          {row.count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 dark:bg-navy-800 overflow-hidden">
                        <div className={`h-full rounded-full ${row.color}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
              <Link href="/renewals" className="btn-secondary w-full text-xs mt-2">
                Open Renewal Assistant
              </Link>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
