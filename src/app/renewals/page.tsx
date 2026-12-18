"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { Sparkles, ExternalLink, CheckSquare, Square } from "lucide-react";

interface ChecklistStep {
  id: string;
  label: string;
  done: boolean;
}

interface RenewalTaskItem {
  id: string;
  title: string;
  status: string;
  priority: string;
  checklist: ChecklistStep[];
  document: {
    id: string;
    title: string;
    documentType: string;
    holderName: string;
    expiryDate: string | null;
  };
  expiryMeta: { label: string; colorClass: string };
  guidance: {
    whyNeeded: string;
    officialUrl: string | null;
    sourceName: string;
    lastVerifiedDate: string;
    requiredDocuments: string[];
  };
}

export default function RenewalAssistantPage() {
  const [tasks, setTasks] = useState<RenewalTaskItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadTasks = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/renewals", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setTasks(data.tasks || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const updateStatus = async (id: string, status: string) => {
    await fetch("/api/renewals", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    loadTasks();
  };

  const toggleStep = async (task: RenewalTaskItem, stepId: string) => {
    const nextChecklist = task.checklist.map((s) =>
      s.id === stepId ? { ...s, done: !s.done } : s
    );
    const allDone = nextChecklist.length > 0 && nextChecklist.every((s) => s.done);
    await fetch("/api/renewals", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: task.id,
        checklistJson: JSON.stringify(nextChecklist),
        status: allDone ? "COMPLETED" : task.status === "NOT_STARTED" ? "IN_PROGRESS" : task.status,
      }),
    });
    loadTasks();
  };

  return (
    <AppShell
      title="Smart Renewal Assistant"
      subtitle="Step-by-step renewal checklists, verified authority portals, and progress tracking"
    >
      {loading ? (
        <div className="card-surface p-8 text-center text-sm text-slate-500">Loading renewal assistant...</div>
      ) : tasks.length === 0 ? (
        <div className="card-surface p-10 text-center space-y-3">
          <Sparkles className="h-9 w-9 text-electric-500 mx-auto" />
          <h3 className="text-base font-semibold">No active renewal tasks</h3>
          <p className="text-sm text-slate-500">
            Upload a document with an expiry or renewal date to generate an automatic renewal checklist.
          </p>
          <Link href="/documents/upload" className="btn-primary inline-flex">
            Upload Document
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {tasks.map((task) => {
            const doneCount = task.checklist.filter((c) => c.done).length;
            return (
              <div key={task.id} className="card-surface p-5 sm:p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/documents/${task.document.id}`}
                        className="text-base font-semibold hover:text-electric-500"
                      >
                        {task.title}
                      </Link>
                      <span className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${task.expiryMeta.colorClass}`}>
                        {task.expiryMeta.label}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {task.document.documentType} • Holder: {task.document.holderName}
                      {task.document.expiryDate && (
                        <> • Due {new Date(task.document.expiryDate).toLocaleDateString("en-IN")}</>
                      )}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={task.status}
                      onChange={(e) => updateStatus(task.id, e.target.value)}
                      className="input-field w-auto py-1.5 text-xs font-medium"
                    >
                      <option value="NOT_STARTED">Not Started</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="SUBMITTED">Submitted</option>
                      <option value="COMPLETED">Completed</option>
                    </select>
                  </div>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300">{task.guidance.whyNeeded}</p>

                <div className="grid md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <div className="text-xs font-semibold">
                      Renewal Checklist ({doneCount}/{task.checklist.length})
                    </div>
                    <div className="space-y-1.5">
                      {task.checklist.map((step) => (
                        <button
                          key={step.id}
                          type="button"
                          onClick={() => toggleStep(task, step.id)}
                          className="flex items-start gap-2 text-left text-xs w-full rounded-lg p-1.5 hover:bg-slate-50 dark:hover:bg-navy-800 transition"
                        >
                          {step.done ? (
                            <CheckSquare className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                          ) : (
                            <Square className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                          )}
                          <span className={step.done ? "line-through text-slate-400" : ""}>
                            {step.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-50 dark:bg-navy-800/60 p-4 space-y-2.5 text-xs">
                    <div className="font-semibold">Required Documents</div>
                    <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300">
                      {task.guidance.requiredDocuments.map((d) => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                    <div className="border-t border-slate-200 dark:border-slate-700 pt-2.5 text-[11px] text-slate-500 space-y-1">
                      <div>Source: {task.guidance.sourceName}</div>
                      <div>Last Verified: {task.guidance.lastVerifiedDate}</div>
                      {task.guidance.officialUrl && (
                        <a
                          href={task.guidance.officialUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-electric-500 hover:underline pt-1"
                        >
                          Open Official Portal <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
