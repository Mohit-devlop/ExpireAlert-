"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ShieldAlert, ArrowLeft } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<{ message: string; emailConfigured: boolean } | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setStatus(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Request failed");
        return;
      }
      setStatus({ message: data.message, emailConfigured: Boolean(data.emailConfigured) });
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-navy-950 p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-electric-500 to-cyanbrand-500 text-white">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold">ExpireAlert AI</span>
          </Link>
          <h1 className="text-2xl font-bold">Reset your password</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Request an email reset link or proceed with your Account Recovery Code.
          </p>
        </div>

        <div className="card-surface p-6 space-y-4">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300">
              {error}
            </div>
          )}

          {status && (
            <div
              className={`rounded-lg border px-3.5 py-3 text-xs space-y-2 ${
                status.emailConfigured
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300"
                  : "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300"
              }`}
            >
              <p>{status.message}</p>
              <Link href="/reset-password" className="inline-block font-semibold underline">
                Go to Password Reset Form →
              </Link>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium mb-1">Registered Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-field"
              />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
              {loading ? "Processing..." : "Request Password Reset"}
            </button>
          </form>

          <div className="border-t border-slate-200 dark:border-slate-800 pt-3 flex items-center justify-between text-xs">
            <Link href="/login" className="inline-flex items-center gap-1 text-slate-500 hover:text-electric-500">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
            </Link>
            <Link href="/reset-password" className="font-semibold text-electric-500 hover:underline">
              Have a Recovery Code?
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
