"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { PAYMENT_CATEGORIES, PAYMENT_FREQUENCIES } from "@/lib/constants";
import { CreditCard, ShieldAlert, CheckCircle2, Plus, Trash2, History } from "lucide-react";

interface PaymentItem {
  id: string;
  name: string;
  category: string;
  amount: number;
  currency: string;
  frequency: string;
  customIntervalDays: number | null;
  nextPaymentDate: string;
  paymentMethod: string;
  autoPayEnabled: boolean;
  cancellationDate: string | null;
  reminderOffsets: string;
  status: string;
  daysUntilDue: number | null;
}

export default function AutoPayManagerPage() {
  const [payments, setPayments] = useState<PaymentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  const [name, setName] = useState("");
  const [category, setCategory] = useState("SUBSCRIPTION");
  const [amount, setAmount] = useState("");
  const [frequency, setFrequency] = useState("MONTHLY");
  const [customIntervalDays, setCustomIntervalDays] = useState("30");
  const [nextPaymentDate, setNextPaymentDate] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("UPI Mandate");
  const [autoPayEnabled, setAutoPayEnabled] = useState(true);
  const [cancellationDate, setCancellationDate] = useState("");
  const [mandateNote, setMandateNote] = useState("");

  const loadPayments = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/payments", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setPayments(data.payments || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPayments();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMsg("");
    const res = await fetch("/api/payments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        category,
        amount: Number(amount),
        frequency,
        customIntervalDays: frequency === "CUSTOM" ? Number(customIntervalDays) : null,
        nextPaymentDate,
        paymentMethod,
        autoPayEnabled,
        cancellationDate: cancellationDate || null,
        mandateNote: mandateNote || null,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to add payment");
      return;
    }
    setName("");
    setAmount("");
    setMandateNote("");
    setMsg("Recurring payment added to tracker.");
    loadPayments();
  };

  const markPaid = async (id: string) => {
    const res = await fetch(`/api/payments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "MARK_PAID" }),
    });
    if (res.ok) {
      setMsg("Payment recorded in history and next due date advanced.");
      loadPayments();
    }
  };

  const toggleAutoPay = async (id: string, current: boolean) => {
    await fetch(`/api/payments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "UPDATE", autoPayEnabled: !current }),
    });
    loadPayments();
  };

  const deletePayment = async (id: string) => {
    if (!confirm("Delete this recurring payment tracker?")) return;
    await fetch(`/api/payments/${id}`, { method: "DELETE" });
    loadPayments();
  };

  return (
    <AppShell
      title="AutoPay Manager"
      subtitle="Track subscriptions, EMIs, utility bills, insurance, and recurring mandates"
      actions={
        <Link href="/payments/history" className="btn-secondary py-1.5 px-3 text-xs">
          <History className="h-3.5 w-3.5" /> Payment History
        </Link>
      }
    >
      {/* Payment Safety Banner */}
      <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50/80 dark:border-amber-900 dark:bg-amber-950/40 p-4 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200">
        <ShieldAlert className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <strong>Payment Safety Notice:</strong> ExpireAlert AI tracks recurring schedules, sends advance
          deduction alerts, and logs confirmed payments. It does <strong>not</strong> execute bank debits
          automatically without an authorized payment gateway mandate, and never stores UPI PINs, CVVs, OTPs,
          passwords, or raw card numbers.
        </div>
      </div>

      {msg && (
        <div className="mb-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900 px-4 py-2 text-xs text-emerald-700 dark:text-emerald-300">
          {msg}
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-4">
          {loading ? (
            <div className="card-surface p-8 text-center text-sm text-slate-500">Loading payments...</div>
          ) : payments.length === 0 ? (
            <div className="card-surface p-10 text-center text-sm text-slate-500">
              No recurring payments tracked yet. Add your first EMI, subscription, or utility bill.
            </div>
          ) : (
            <div className="space-y-3">
              {payments.map((p) => {
                const days = p.daysUntilDue ?? 0;
                const badgeClass =
                  days < 0
                    ? "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/60 dark:text-red-300"
                    : days <= 3
                      ? "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/60 dark:text-orange-300"
                      : days <= 10
                        ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300"
                        : "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300";

                return (
                  <div key={p.id} className="card-surface p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-base font-semibold">{p.name}</span>
                        <span className="rounded bg-slate-100 dark:bg-navy-800 px-2 py-0.5 text-[10px] font-semibold">
                          {p.category.replaceAll("_", " ")}
                        </span>
                        <span className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${badgeClass}`}>
                          {days < 0 ? `Overdue ${Math.abs(days)}d` : days === 0 ? "Due Today" : `Due in ${days}d`}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        Next: <strong>{new Date(p.nextPaymentDate).toLocaleDateString("en-IN")}</strong> •{" "}
                        {p.frequency} • {p.paymentMethod}
                        {p.cancellationDate && (
                          <> • Cancel/Review by {new Date(p.cancellationDate).toLocaleDateString("en-IN")}</>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                      <div className="text-base font-bold mr-2">
                        {p.currency} {p.amount.toLocaleString("en-IN")}
                      </div>
                      <button
                        onClick={() => toggleAutoPay(p.id, p.autoPayEnabled)}
                        className={`rounded-lg px-2.5 py-1.5 text-xs font-medium border ${
                          p.autoPayEnabled
                            ? "border-cyanbrand-500/40 bg-cyanbrand-500/10 text-cyanbrand-600 dark:text-cyanbrand-300"
                            : "border-slate-200 dark:border-slate-700 text-slate-500"
                        }`}
                      >
                        {p.autoPayEnabled ? "AutoPay: ON" : "AutoPay: OFF"}
                      </button>
                      <button
                        onClick={() => markPaid(p.id)}
                        className="btn-primary py-1.5 px-3 text-xs"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Mark Paid
                      </button>
                      <button
                        onClick={() => deletePayment(p.id)}
                        className="rounded p-1.5 text-slate-400 hover:text-red-600"
                        title="Delete payment"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Add Payment Form */}
        <div className="lg:col-span-4">
          <form onSubmit={handleCreate} className="card-surface p-5 space-y-3.5 sticky top-20">
            <h2 className="text-base font-semibold flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-electric-500" /> Add Recurring Payment
            </h2>

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-medium mb-1">Payment Name</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Home Loan EMI"
                className="input-field"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Category</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-field">
                  {PAYMENT_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Amount (INR)</label>
                <input
                  type="number"
                  required
                  min="1"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="input-field"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Frequency</label>
                <select value={frequency} onChange={(e) => setFrequency(e.target.value)} className="input-field">
                  {PAYMENT_FREQUENCIES.map((f) => (
                    <option key={f.value} value={f.value}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Next Payment Date</label>
                <input
                  type="date"
                  required
                  value={nextPaymentDate}
                  onChange={(e) => setNextPaymentDate(e.target.value)}
                  className="input-field"
                />
              </div>
            </div>

            {frequency === "CUSTOM" && (
              <div>
                <label className="block text-xs font-medium mb-1">Custom Interval (Days)</label>
                <input
                  type="number"
                  min="1"
                  value={customIntervalDays}
                  onChange={(e) => setCustomIntervalDays(e.target.value)}
                  className="input-field"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium mb-1">Payment Method (Label Only)</label>
              <input
                required
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                placeholder="UPI Mandate / Bank Auto-Debit"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Renewal / Cancellation Review Date</label>
              <input
                type="date"
                value={cancellationDate}
                onChange={(e) => setCancellationDate(e.target.value)}
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Reminder Note (No PIN/CVV/OTP)</label>
              <input
                value={mandateNote}
                onChange={(e) => setMandateNote(e.target.value)}
                placeholder="Optional tracking note"
                className="input-field"
              />
            </div>

            <label className="flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={autoPayEnabled}
                onChange={(e) => setAutoPayEnabled(e.target.checked)}
              />
              AutoPay mandate is active on bank/UPI app
            </label>

            <button type="submit" className="btn-primary w-full">
              <Plus className="h-4 w-4" /> Save Recurring Payment
            </button>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
