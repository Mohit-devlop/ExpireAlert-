"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { ShieldCheck, KeyRound, Laptop, Trash2 } from "lucide-react";

interface SessionRow {
  id: string;
  userAgent: string | null;
  ipAddress: string | null;
  createdAt: string;
  expiresAt: string;
}

interface AuditRow {
  id: string;
  action: string;
  entityType: string;
  ipAddress: string | null;
  createdAt: string;
}

export default function SecuritySettingsPage() {
  const [currentSessionId, setCurrentSessionId] = useState("");
  const [sessions, setSessions] = useState<SessionRow[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditRow[]>([]);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [recoveryCode, setRecoveryCode] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const loadSecurity = async () => {
    const res = await fetch("/api/security", { cache: "no-store" });
    if (res.ok) {
      const d = await res.json();
      setCurrentSessionId(d.currentSessionId);
      setSessions(d.sessions || []);
      setAuditLogs(d.auditLogs || []);
    }
  };

  useEffect(() => {
    loadSecurity();
  }, []);

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    setError("");
    const res = await fetch("/api/security", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "CHANGE_PASSWORD",
        currentPassword,
        newPassword,
      }),
    });
    const d = await res.json();
    if (!res.ok) {
      setError(d.error || "Password update failed");
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setMsg(d.message);
    loadSecurity();
  };

  const rotateRecovery = async () => {
    const res = await fetch("/api/security", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "REGENERATE_RECOVERY_CODE" }),
    });
    const d = await res.json();
    if (res.ok) {
      setRecoveryCode(d.recoveryCode);
      loadSecurity();
    }
  };

  const revokeSession = async (sessionId: string) => {
    await fetch(`/api/security?sessionId=${sessionId}`, { method: "DELETE" });
    loadSecurity();
  };

  return (
    <AppShell
      title="Security Settings"
      subtitle="Password management, recovery codes, active sessions, and immutable audit logs"
    >
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-6">
          <form onSubmit={changePassword} className="card-surface p-6 space-y-4">
            <h2 className="text-base font-semibold flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-electric-500" /> Change Password
            </h2>
            {msg && (
              <div className="rounded bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-700">
                {msg}
              </div>
            )}
            {error && (
              <div className="rounded bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
                {error}
              </div>
            )}
            <div>
              <label className="block text-xs font-medium mb-1">Current Password</label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">New Password (min 8 chars)</label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="input-field"
              />
            </div>
            <button type="submit" className="btn-primary w-full">
              Update Password
            </button>
          </form>

          <div className="card-surface p-6 space-y-3">
            <h2 className="text-base font-semibold flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-500" /> Account Recovery Code
            </h2>
            <p className="text-xs text-slate-500">
              Generate a fresh recovery code to reset your password offline if SMTP email is unavailable.
            </p>
            {recoveryCode && (
              <div className="rounded-lg bg-slate-100 dark:bg-navy-800 p-3 font-mono text-sm font-bold text-center">
                {recoveryCode}
              </div>
            )}
            <button onClick={rotateRecovery} className="btn-secondary w-full text-xs">
              Generate New Recovery Code
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="card-surface p-6 space-y-3">
            <h2 className="text-base font-semibold flex items-center gap-2">
              <Laptop className="h-4 w-4 text-electric-500" /> Active Sessions ({sessions.length})
            </h2>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {sessions.map((s) => (
                <div key={s.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-medium truncate">
                      {s.id === currentSessionId ? "Current Session • " : ""}
                      {s.ipAddress || "127.0.0.1"}
                    </div>
                    <div className="text-slate-500 truncate">{s.userAgent || "Browser Session"}</div>
                  </div>
                  {s.id !== currentSessionId && (
                    <button
                      onClick={() => revokeSession(s.id)}
                      className="text-red-600 hover:underline inline-flex items-center gap-1 shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Revoke
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="card-surface p-6 space-y-3">
            <h2 className="text-base font-semibold">Recent Security & Audit Logs</h2>
            <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {auditLogs.map((log) => (
                <div key={log.id} className="py-2 flex items-center justify-between gap-2">
                  <div>
                    <span className="font-mono font-semibold text-electric-500">{log.action}</span>
                    <span className="text-slate-500 ml-2">({log.entityType})</span>
                  </div>
                  <div className="text-slate-400 shrink-0">
                    {new Date(log.createdAt).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
