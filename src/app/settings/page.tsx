"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { useTheme } from "@/components/ThemeProvider";
import { ShieldCheck, Plus, Save } from "lucide-react";

export default function ProfileSettingsPage() {
  const { theme, setTheme } = useTheme();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [preferredLanguage, setPreferredLanguage] = useState("en");
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [whatsappConsent, setWhatsappConsent] = useState(false);
  const [integrations, setIntegrations] = useState<Record<string, { configured: boolean; label: string }>>({});
  const [msg, setMsg] = useState("");

  // Workspace creator
  const [wsName, setWsName] = useState("");
  const [wsType, setWsType] = useState("FAMILY");

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/profile", { cache: "no-store" });
      if (res.ok) {
        const d = await res.json();
        if (d.profile) {
          setFullName(d.profile.fullName || "");
          setPhone(d.profile.phone || "");
          setPreferredLanguage(d.profile.preferredLanguage || "en");
          setTimezone(d.profile.timezone || "Asia/Kolkata");
          setWhatsappConsent(Boolean(d.profile.whatsappConsent));
        }
        setIntegrations(d.integrations || {});
      }
    })();
  }, []);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName,
        phone,
        preferredLanguage,
        timezone,
        theme,
        whatsappConsent,
      }),
    });
    if (res.ok) setMsg("Profile & consent preferences updated.");
  };

  const createWorkspace = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/workspaces", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: wsName, type: wsType }),
    });
    if (res.ok) {
      window.location.reload();
    }
  };

  return (
    <AppShell
      title="Profile & Settings"
      subtitle="Personal preferences, workspace creation, and integration status"
      actions={
        <Link href="/settings/security" className="btn-secondary py-1.5 px-3 text-xs">
          <ShieldCheck className="h-3.5 w-3.5" /> Security Settings
        </Link>
      }
    >
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          <form onSubmit={saveProfile} className="card-surface p-6 space-y-4">
            <h2 className="text-base font-semibold">Profile & Language</h2>
            {msg && (
              <div className="rounded bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300">
                {msg}
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">Full Name</label>
                <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="input-field" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Phone Number</label>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} className="input-field" />
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">AI & UI Language</label>
                <select value={preferredLanguage} onChange={(e) => setPreferredLanguage(e.target.value)} className="input-field">
                  <option value="en">English</option>
                  <option value="hi">हिन्दी (Hindi)</option>
                  <option value="gu">ગુજરાતી (Gujarati)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Timezone</label>
                <input value={timezone} onChange={(e) => setTimezone(e.target.value)} className="input-field" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Appearance</label>
                <select
                  value={theme}
                  onChange={(e) => setTheme(e.target.value as "light" | "dark")}
                  className="input-field"
                >
                  <option value="light">Light Mode</option>
                  <option value="dark">Dark Mode</option>
                </select>
              </div>
            </div>

            <label className="flex items-start gap-2.5 rounded-lg border border-slate-200 dark:border-slate-800 p-3 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={whatsappConsent}
                onChange={(e) => setWhatsappConsent(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                <strong>Explicit WhatsApp Opt-in Consent:</strong> I consent to receive document expiry
                alerts on WhatsApp when the WhatsApp Business API is configured.
              </span>
            </label>

            <button type="submit" className="btn-primary">
              <Save className="h-4 w-4" /> Save Preferences
            </button>
          </form>

          <form onSubmit={createWorkspace} className="card-surface p-6 space-y-4">
            <h2 className="text-base font-semibold">Create New Workspace</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">Workspace Name</label>
                <input
                  required
                  value={wsName}
                  onChange={(e) => setWsName(e.target.value)}
                  placeholder="e.g., Shah Family Vault"
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Workspace Type</label>
                <select value={wsType} onChange={(e) => setWsType(e.target.value)} className="input-field">
                  <option value="PERSONAL">Personal</option>
                  <option value="FAMILY">Family</option>
                  <option value="BUSINESS">Business</option>
                </select>
              </div>
            </div>
            <button type="submit" className="btn-secondary">
              <Plus className="h-4 w-4" /> Create & Switch Workspace
            </button>
          </form>
        </div>

        <div className="lg:col-span-5">
          <div className="card-surface p-6 space-y-3">
            <h2 className="text-base font-semibold">Server Integration Status</h2>
            <p className="text-xs text-slate-500">
              Third-party keys are managed strictly on the server via <code>.env</code>. Unconfigured services
              are transparently labeled below.
            </p>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {Object.entries(integrations).map(([key, info]) => (
                <div key={key} className="py-3 flex items-center justify-between gap-2">
                  <span className="font-semibold uppercase text-slate-600 dark:text-slate-300">{key}</span>
                  <span
                    className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                      info.configured
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                        : "bg-slate-100 text-slate-600 dark:bg-navy-800 dark:text-slate-400"
                    }`}
                  >
                    {info.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
