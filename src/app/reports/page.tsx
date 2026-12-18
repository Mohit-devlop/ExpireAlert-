"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { Download, Printer } from "lucide-react";

interface ReportsData {
  workspace: { name: string; type: string };
  complianceScore: number;
  documentCount: number;
  byStatus: { SAFE: number; UPCOMING: number; URGENT: number; EXPIRED: number; PERMANENT: number };
  renewalSummary: { total: number; completed: number; inProgress: number; notStarted: number };
  paymentSpendByCategory: Record<string, number>;
  totalActiveMonthlyCommitments: number;
  totalPaidAllTime: number;
}

export default function ReportsPage() {
  const [data, setData] = useState<ReportsData | null>(null);

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/reports", { cache: "no-store" });
      if (res.ok) setData(await res.json());
    })();
  }, []);

  return (
    <AppShell
      title="Reports & Analytics"
      subtitle="Live compliance score, expiry breakdown, and recurring financial commitments"
      actions={
        <div className="flex gap-2">
          <button onClick={() => window.print()} className="btn-secondary py-1.5 px-3 text-xs">
            <Printer className="h-3.5 w-3.5" /> Print Report
          </button>
          <a href="/api/reports?format=csv" className="btn-primary py-1.5 px-3 text-xs">
            <Download className="h-3.5 w-3.5" /> Export CSV
          </a>
        </div>
      }
    >
      {!data ? (
        <div className="card-surface p-8 text-center text-sm text-slate-500">Generating analytics...</div>
      ) : (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-4 gap-4">
            <div className="card-surface p-5">
              <div className="text-xs text-slate-500">Compliance Score</div>
              <div className="text-3xl font-bold text-emerald-600 mt-1">{data.complianceScore}%</div>
            </div>
            <div className="card-surface p-5">
              <div className="text-xs text-slate-500">Tracked Documents</div>
              <div className="text-3xl font-bold mt-1">{data.documentCount}</div>
            </div>
            <div className="card-surface p-5">
              <div className="text-xs text-slate-500">Monthly Recurring Burn</div>
              <div className="text-3xl font-bold mt-1">
                ₹{data.totalActiveMonthlyCommitments.toLocaleString("en-IN")}
              </div>
            </div>
            <div className="card-surface p-5">
              <div className="text-xs text-slate-500">Total Logged Payments</div>
              <div className="text-3xl font-bold mt-1">
                ₹{data.totalPaidAllTime.toLocaleString("en-IN")}
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="card-surface p-5 space-y-3">
              <h2 className="text-base font-semibold">Document Health Breakdown</h2>
              {[
                { label: "Safe (>30 days)", val: data.byStatus.SAFE, color: "bg-emerald-500" },
                { label: "Upcoming (16–30 days)", val: data.byStatus.UPCOMING, color: "bg-amber-500" },
                { label: "Urgent (0–15 days)", val: data.byStatus.URGENT, color: "bg-orange-500" },
                { label: "Expired / Overdue", val: data.byStatus.EXPIRED, color: "bg-red-500" },
                { label: "Permanent Records", val: data.byStatus.PERMANENT, color: "bg-slate-500" },
              ].map((row) => {
                const pct = data.documentCount > 0 ? Math.round((row.val / data.documentCount) * 100) : 0;
                return (
                  <div key={row.label} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span>{row.label}</span>
                      <span className="font-semibold">
                        {row.val} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-navy-800">
                      <div className={`h-full rounded-full ${row.color}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="card-surface p-5 space-y-3">
              <h2 className="text-base font-semibold">Active Payment Commitments by Category</h2>
              {Object.keys(data.paymentSpendByCategory).length === 0 ? (
                <p className="text-xs text-slate-500">No active payment commitments.</p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {Object.entries(data.paymentSpendByCategory).map(([cat, amt]) => (
                    <div key={cat} className="py-2.5 flex justify-between">
                      <span className="font-medium">{cat.replaceAll("_", " ")}</span>
                      <span className="font-bold">₹{amt.toLocaleString("en-IN")}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
