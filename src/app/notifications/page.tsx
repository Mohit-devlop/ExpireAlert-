"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { Bell, CheckCheck, RefreshCw, AlertCircle, CheckCircle2 } from "lucide-react";

interface NotificationRow {
  id: string;
  channel: string;
  title: string;
  message: string;
  deliveryStatus: string;
  errorMessage: string | null;
  attempts: number;
  isRead: boolean;
  createdAt: string;
}

interface Prefs {
  inAppEnabled: boolean;
  emailEnabled: boolean;
  pushEnabled: boolean;
  whatsappEnabled: boolean;
  defaultDaysBefore: string;
  paymentDaysBefore: string;
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationRow[]>([]);
  const [prefs, setPrefs] = useState<Prefs>({
    inAppEnabled: true,
    emailEnabled: true,
    pushEnabled: false,
    whatsappEnabled: false,
    defaultDaysBefore: "90,60,30,15,7,3,0",
    paymentDaysBefore: "7,3,1,0",
  });
  const [integrations, setIntegrations] = useState<Record<string, { configured: boolean; label: string }>>({});
  const [scheduler, setScheduler] = useState<{ enabled: boolean; started: boolean; lastRunAt: string | null } | null>(null);
  const [whatsappConsent, setWhatsappConsent] = useState(false);
  const [sweepResult, setSweepResult] = useState("");
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    const res = await fetch("/api/notifications", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setNotifications(data.notifications || []);
      if (data.preferences) setPrefs(data.preferences);
      setIntegrations(data.integrations || {});
      setScheduler(data.scheduler || null);
      setWhatsappConsent(Boolean(data.whatsappConsent));
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const runJobNow = async () => {
    setSweepResult("Running backend expiry & AutoPay notification job...");
    const res = await fetch("/api/jobs/run-notifications", { method: "POST" });
    if (res.ok) {
      const d = await res.json();
      setSweepResult(
        `Sweep completed at ${new Date(d.ranAt).toLocaleTimeString()}: ${d.createdCount} created, ${d.retriedCount} retried.`
      );
      loadData();
    }
  };

  const savePreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "UPDATE_PREFERENCES", ...prefs }),
    });
    setSaving(false);
    setSweepResult("Notification preferences saved.");
  };

  const markAllRead = async () => {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "MARK_ALL_READ" }),
    });
    loadData();
  };

  return (
    <AppShell
      title="Notifications Center"
      subtitle="Multi-channel reminder engine, delivery status logs, and channel preferences"
      actions={
        <div className="flex gap-2">
          <button onClick={markAllRead} className="btn-secondary py-1.5 px-3 text-xs">
            <CheckCheck className="h-3.5 w-3.5" /> Mark All Read
          </button>
          <button onClick={runJobNow} className="btn-primary py-1.5 px-3 text-xs">
            <RefreshCw className="h-3.5 w-3.5" /> Run Sweep Now
          </button>
        </div>
      }
    >
      {sweepResult && (
        <div className="mb-4 rounded-lg border border-cyanbrand-500/30 bg-cyanbrand-500/10 px-4 py-2.5 text-xs font-medium text-cyanbrand-700 dark:text-cyanbrand-300">
          {sweepResult}
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Notification History */}
        <div className="lg:col-span-7 space-y-4">
          <div className="card-surface p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">Notification History & Delivery Status</h2>
              <span className="text-xs text-slate-500">{notifications.length} records</span>
            </div>

            {notifications.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-500 space-y-2">
                <Bell className="h-8 w-8 mx-auto text-slate-400" />
                <p>No notifications generated yet. Click &quot;Run Sweep Now&quot; to evaluate your documents and payments.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {notifications.map((n) => (
                  <div key={n.id} className="py-3 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-medium text-sm">
                        {!n.isRead && <span className="inline-block h-2 w-2 rounded-full bg-electric-500 mr-2" />}
                        {n.title}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="rounded bg-slate-100 dark:bg-navy-800 px-2 py-0.5 text-[10px] font-semibold">
                          {n.channel}
                        </span>
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                            n.deliveryStatus === "DELIVERED"
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                              : n.deliveryStatus === "NOT_CONFIGURED" || n.deliveryStatus === "CONSENT_REQUIRED"
                                ? "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                                : "bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300"
                          }`}
                        >
                          {n.deliveryStatus}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400">{n.message}</p>
                    {n.errorMessage && (
                      <p className="text-[11px] text-amber-600 dark:text-amber-400 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" /> {n.errorMessage}
                      </p>
                    )}
                    <div className="text-[11px] text-slate-400">
                      {new Date(n.createdAt).toLocaleString()} • Attempts: {n.attempts}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Settings & Channel Configuration */}
        <div className="lg:col-span-5 space-y-5">
          <form onSubmit={savePreferences} className="card-surface p-5 space-y-4">
            <h2 className="text-base font-semibold">Channel Preferences & Schedule</h2>

            <div className="space-y-3 text-sm">
              {[
                { key: "inAppEnabled", label: "In-App Notifications", note: "Always active inside dashboard" },
                { key: "emailEnabled", label: "Email Notifications", note: integrations.email?.label },
                { key: "pushEnabled", label: "Push Notifications (FCM)", note: integrations.push?.label },
                {
                  key: "whatsappEnabled",
                  label: "WhatsApp Business Alerts",
                  note: whatsappConsent
                    ? integrations.whatsapp?.label
                    : "Enable WhatsApp consent in Profile & Settings first",
                },
              ].map((ch) => (
                <label
                  key={ch.key}
                  className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 dark:border-slate-800 p-3 cursor-pointer"
                >
                  <div>
                    <div className="text-xs font-semibold">{ch.label}</div>
                    <div className="text-[11px] text-slate-500">{ch.note}</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(prefs[ch.key as keyof Prefs])}
                    onChange={(e) => setPrefs((p) => ({ ...p, [ch.key]: e.target.checked }))}
                    className="h-4 w-4 mt-0.5"
                  />
                </label>
              ))}
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Default Document Reminder Days</label>
              <input
                value={prefs.defaultDaysBefore}
                onChange={(e) => setPrefs((p) => ({ ...p, defaultDaysBefore: e.target.value }))}
                className="input-field font-mono text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Default Payment Reminder Days</label>
              <input
                value={prefs.paymentDaysBefore}
                onChange={(e) => setPrefs((p) => ({ ...p, paymentDaysBefore: e.target.value }))}
                className="input-field font-mono text-xs"
              />
            </div>

            <button type="submit" disabled={saving} className="btn-primary w-full">
              {saving ? "Saving..." : "Save Notification Settings"}
            </button>
          </form>

          {scheduler && (
            <div className="card-surface p-5 space-y-2 text-xs">
              <div className="font-semibold flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Background Job Scheduler
              </div>
              <div className="text-slate-500">
                Status: {scheduler.enabled ? "Active" : "Disabled"} • Last sweep:{" "}
                {scheduler.lastRunAt ? new Date(scheduler.lastRunAt).toLocaleString() : "Pending"}
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
