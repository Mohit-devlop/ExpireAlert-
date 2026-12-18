"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { ArrowLeft, CheckCircle2 } from "lucide-react";

interface HistoryRow {
  id: string;
  amount: number;
  currency: string;
  paidDate: string;
  dueDate: string;
  paymentMethod: string;
  status: string;
  referenceNote: string | null;
  recurringPayment: {
    name: string;
    category: string;
    frequency: string;
  };
}

export default function PaymentHistoryPage() {
  const [history, setHistory] = useState<HistoryRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/payments/history", { cache: "no-store" });
        if (res.ok) {
          const d = await res.json();
          setHistory(d.history || []);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const totalPaid = history.reduce((acc, h) => acc + h.amount, 0);

  return (
    <AppShell
      title="Payment History"
      subtitle="Recorded recurring payments, EMIs, and subscriptions"
      actions={
        <Link href="/autopay" className="btn-secondary py-1.5 px-3 text-xs">
          <ArrowLeft className="h-3.5 w-3.5" /> AutoPay Manager
        </Link>
      }
    >
      <div className="space-y-4">
        <div className="card-surface p-5 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500">Total Confirmed Payments Logged</div>
            <div className="text-2xl font-bold mt-1">₹{totalPaid.toLocaleString("en-IN")}</div>
          </div>
          <div className="text-xs text-slate-500">{history.length} transaction(s)</div>
        </div>

        <div className="card-surface overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-sm text-slate-500">Loading payment history...</div>
          ) : history.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">No payments logged yet.</div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-800/50">
                <tr>
                  <th className="p-3.5 font-semibold">Payment</th>
                  <th className="p-3.5 font-semibold">Category</th>
                  <th className="p-3.5 font-semibold">Paid Date</th>
                  <th className="p-3.5 font-semibold">Method</th>
                  <th className="p-3.5 font-semibold">Amount</th>
                  <th className="p-3.5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {history.map((h) => (
                  <tr key={h.id}>
                    <td className="p-3.5 font-medium">{h.recurringPayment.name}</td>
                    <td className="p-3.5 text-slate-500">{h.recurringPayment.category}</td>
                    <td className="p-3.5">{new Date(h.paidDate).toLocaleDateString("en-IN")}</td>
                    <td className="p-3.5 text-slate-500">{h.paymentMethod}</td>
                    <td className="p-3.5 font-semibold">
                      {h.currency} {h.amount.toLocaleString("en-IN")}
                    </td>
                    <td className="p-3.5">
                      <span className="inline-flex items-center gap-1 rounded bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" /> {h.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AppShell>
  );
}
