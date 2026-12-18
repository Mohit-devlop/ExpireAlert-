"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { Calendar as CalendarIcon, Download, Plus, CheckCircle2, Trash2 } from "lucide-react";

interface CalendarItem {
  id: string;
  source: "EVENT" | "PAYMENT";
  title: string;
  description: string | null;
  eventType: string;
  date: string;
  status: string;
  reminderDays: string;
}

export default function CalendarPage() {
  const [items, setItems] = useState<CalendarItem[]>([]);
  const [view, setView] = useState<"month" | "week">("month");
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState("");
  const [eventType, setEventType] = useState("CUSTOM");
  const [eventDate, setEventDate] = useState("");
  const [reminderDays, setReminderDays] = useState("30,15,7,3,0");
  const [saving, setSaving] = useState(false);

  const loadCalendar = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/calendar", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setItems(data.items || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCalendar();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await fetch("/api/calendar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, eventType, eventDate, reminderDays }),
    });
    setSaving(false);
    if (res.ok) {
      setTitle("");
      setEventDate("");
      loadCalendar();
    }
  };

  const toggleCompleted = async (id: string, currentStatus: string) => {
    const next = currentStatus === "COMPLETED" ? "UPCOMING" : "COMPLETED";
    await fetch(`/api/calendar/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    loadCalendar();
  };

  const deleteEvent = async (id: string) => {
    await fetch(`/api/calendar/${id}`, { method: "DELETE" });
    loadCalendar();
  };

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const weekStart = new Date(currentDate);
  weekStart.setDate(currentDate.getDate() - currentDate.getDay());
  const weekDays = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    return d;
  });

  const itemsForDay = (d: Date) => {
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    return items.filter((item) => item.date.slice(0, 10) === iso);
  };

  return (
    <AppShell
      title="Expiry & Deadline Calendar"
      subtitle="Document expiries, FD/RD maturities, AutoPay dates, and custom deadlines"
      actions={
        <a href="/api/calendar/export" className="btn-secondary py-1.5 px-3 text-xs">
          <Download className="h-3.5 w-3.5" /> Export .ICS
        </a>
      }
    >
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-4">
          <div className="card-surface p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  setCurrentDate(
                    view === "month"
                      ? new Date(year, month - 1, 1)
                      : new Date(currentDate.getTime() - 7 * 86400000)
                  )
                }
                className="btn-secondary py-1 px-2.5 text-xs"
              >
                Prev
              </button>
              <span className="text-sm font-semibold min-w-[140px] text-center">
                {currentDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
              </span>
              <button
                onClick={() =>
                  setCurrentDate(
                    view === "month"
                      ? new Date(year, month + 1, 1)
                      : new Date(currentDate.getTime() + 7 * 86400000)
                  )
                }
                className="btn-secondary py-1 px-2.5 text-xs"
              >
                Next
              </button>
            </div>

            <div className="flex gap-1.5">
              <button
                onClick={() => setView("month")}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                  view === "month" ? "bg-electric-500 text-white" : "bg-slate-100 dark:bg-navy-800"
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setView("week")}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                  view === "week" ? "bg-electric-500 text-white" : "bg-slate-100 dark:bg-navy-800"
                }`}
              >
                Weekly
              </button>
            </div>
          </div>

          {view === "month" ? (
            <div className="card-surface p-4 overflow-x-auto">
              <div className="grid grid-cols-7 gap-2 min-w-[600px]">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                  <div key={d} className="text-center text-xs font-semibold text-slate-500 pb-1">
                    {d}
                  </div>
                ))}
                {Array.from({ length: firstDayOfMonth }).map((_, idx) => (
                  <div key={`empty-${idx}`} className="h-24 rounded-lg bg-slate-50/50 dark:bg-navy-800/20" />
                ))}
                {Array.from({ length: daysInMonth }).map((_, idx) => {
                  const dayNum = idx + 1;
                  const cellDate = new Date(year, month, dayNum);
                  const dayItems = itemsForDay(cellDate);
                  return (
                    <div
                      key={dayNum}
                      className="h-24 rounded-lg border border-slate-200/80 dark:border-slate-800 p-1.5 flex flex-col overflow-hidden"
                    >
                      <span className="text-[11px] font-semibold text-slate-500">{dayNum}</span>
                      <div className="mt-1 space-y-1 overflow-y-auto">
                        {dayItems.map((it) => (
                          <div
                            key={it.id}
                            title={it.title}
                            className={`truncate rounded px-1.5 py-0.5 text-[10px] font-medium ${
                              it.status === "COMPLETED"
                                ? "bg-emerald-100 text-emerald-700 line-through dark:bg-emerald-950/60 dark:text-emerald-300"
                                : it.source === "PAYMENT"
                                  ? "bg-cyanbrand-500/15 text-cyanbrand-700 dark:text-cyanbrand-300"
                                  : "bg-electric-500/15 text-electric-700 dark:text-electric-300"
                            }`}
                          >
                            {it.title}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="card-surface p-4 grid sm:grid-cols-7 gap-3">
              {weekDays.map((d) => {
                const dayItems = itemsForDay(d);
                return (
                  <div key={d.toISOString()} className="rounded-lg border border-slate-200 dark:border-slate-800 p-2.5 min-h-[160px]">
                    <div className="text-xs font-semibold border-b border-slate-100 dark:border-slate-800 pb-1.5 mb-2">
                      {d.toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short" })}
                    </div>
                    <div className="space-y-1.5">
                      {dayItems.map((it) => (
                        <div
                          key={it.id}
                          className="rounded bg-electric-500/10 p-1.5 text-[11px] font-medium text-electric-700 dark:text-electric-300"
                        >
                          {it.title}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Upcoming Deadlines List */}
          <div className="card-surface p-5 space-y-3">
            <h3 className="text-sm font-semibold">All Scheduled Deadlines ({items.length})</h3>
            {loading ? (
              <p className="text-xs text-slate-500">Loading...</p>
            ) : items.length === 0 ? (
              <p className="text-xs text-slate-500">No events scheduled yet.</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {items.map((it) => (
                  <div key={it.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className={`text-sm font-medium ${it.status === "COMPLETED" ? "line-through text-slate-400" : ""}`}>
                        {it.title}
                      </div>
                      <div className="text-xs text-slate-500">
                        {new Date(it.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })} •{" "}
                        {it.eventType.replaceAll("_", " ")}
                      </div>
                    </div>
                    {it.source === "EVENT" && !it.id.startsWith("doc-") && (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => toggleCompleted(it.id, it.status)}
                          className="rounded p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                          title="Mark completed"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => deleteEvent(it.id)}
                          className="rounded p-1.5 text-slate-400 hover:text-red-600"
                          title="Delete event"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Add Event Form */}
        <div className="lg:col-span-4">
          <form onSubmit={handleAdd} className="card-surface p-5 space-y-4 sticky top-20">
            <h2 className="text-base font-semibold flex items-center gap-2">
              <CalendarIcon className="h-4 w-4 text-electric-500" />
              Add Custom Deadline
            </h2>

            <div>
              <label className="block text-xs font-medium mb-1">Event Title</label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Vehicle Insurance Review"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Event Type</label>
              <select value={eventType} onChange={(e) => setEventType(e.target.value)} className="input-field">
                <option value="CUSTOM">Custom Deadline</option>
                <option value="RENEWAL_DEADLINE">Renewal Deadline</option>
                <option value="DOCUMENT_EXPIRY">Document Expiry</option>
                <option value="FD_MATURITY">FD / RD Maturity</option>
                <option value="AUTOPAY">AutoPay Date</option>
                <option value="EMI">EMI Date</option>
                <option value="SUBSCRIPTION">Subscription Renewal</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Deadline Date</label>
              <input
                type="date"
                required
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Custom Reminders (days before)</label>
              <input
                value={reminderDays}
                onChange={(e) => setReminderDays(e.target.value)}
                className="input-field font-mono text-xs"
              />
            </div>

            <button type="submit" disabled={saving} className="btn-primary w-full">
              <Plus className="h-4 w-4" /> {saving ? "Adding..." : "Add to Calendar"}
            </button>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
