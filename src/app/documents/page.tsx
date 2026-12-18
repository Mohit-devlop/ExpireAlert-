"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { Search, UploadCloud, FileText, Trash2, ExternalLink } from "lucide-react";

interface DocItem {
  id: string;
  title: string;
  categoryGroup: string;
  documentType: string;
  holderName: string;
  documentNumber: string | null;
  dateType: string;
  expiryDate: string | null;
  isPermanent: boolean;
  branch: string | null;
  fileName: string | null;
  familyMember?: { fullName: string; relationship: string } | null;
  employee?: { fullName: string; branch: string } | null;
  expiryMeta: {
    status: string;
    label: string;
    daysRemaining: number | null;
    colorClass: string;
  };
}

export default function MyDocumentsPage() {
  const [docs, setDocs] = useState<DocItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryGroup, setCategoryGroup] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("expiry_asc");

  const loadDocs = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (search) qs.set("search", search);
      if (categoryGroup) qs.set("categoryGroup", categoryGroup);
      if (status) qs.set("status", status);
      if (sort) qs.set("sort", sort);
      const res = await fetch(`/api/documents?${qs.toString()}`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setDocs(data.documents || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocs();
  }, [categoryGroup, status, sort]);

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Permanently delete "${title}" and its encrypted file?`)) return;
    const res = await fetch(`/api/documents/${id}`, { method: "DELETE" });
    if (res.ok) {
      setDocs((prev) => prev.filter((d) => d.id !== id));
    }
  };

  return (
    <AppShell
      title="My Documents"
      subtitle="Personal, Business, and Financial records with encrypted vault storage"
      actions={
        <Link href="/documents/upload" className="btn-primary py-1.5 px-3 text-xs">
          <UploadCloud className="h-3.5 w-3.5" />
          Upload Document
        </Link>
      }
    >
      <div className="space-y-5">
        {/* Category Pills + Search + Filters */}
        <div className="card-surface p-4 flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {[
              { value: "", label: "All Categories" },
              { value: "PERSONAL", label: "Personal (11)" },
              { value: "BUSINESS", label: "Business (7)" },
              { value: "FINANCIAL", label: "Financial (7)" },
            ].map((tab) => (
              <button
                key={tab.value}
                onClick={() => setCategoryGroup(tab.value)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  categoryGroup === tab.value
                    ? "bg-electric-500 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-navy-800 dark:text-slate-300"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 items-center">
            <div className="relative flex-1 sm:w-56">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && loadDocs()}
                placeholder="Search title, number, holder..."
                className="input-field pl-9 py-1.5 text-xs"
              />
            </div>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="input-field w-auto py-1.5 text-xs"
            >
              <option value="">All Statuses</option>
              <option value="EXPIRED">Red — Expired</option>
              <option value="URGENT">Orange — Urgent (≤15d)</option>
              <option value="UPCOMING">Yellow — Upcoming (≤30d)</option>
              <option value="SAFE">Green — Safe</option>
              <option value="PERMANENT">Permanent Record</option>
            </select>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="input-field w-auto py-1.5 text-xs"
            >
              <option value="expiry_asc">Soonest Expiry</option>
              <option value="expiry_desc">Latest Expiry</option>
              <option value="title_asc">Title A–Z</option>
            </select>

            <button onClick={loadDocs} className="btn-secondary py-1.5 px-3 text-xs">
              Search
            </button>
          </div>
        </div>

        {/* Documents List */}
        {loading ? (
          <div className="card-surface p-8 text-center text-sm text-slate-500">
            Loading encrypted documents...
          </div>
        ) : docs.length === 0 ? (
          <div className="card-surface p-12 text-center space-y-3">
            <FileText className="h-10 w-10 text-slate-400 mx-auto" />
            <h3 className="text-base font-semibold">No documents match your filters</h3>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              Upload a PDF or image to scan with AI/OCR or add a document manually.
            </p>
            <Link href="/documents/upload" className="btn-primary inline-flex">
              <UploadCloud className="h-4 w-4" /> Upload First Document
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
            {docs.map((doc) => (
              <div key={doc.id} className="card-surface p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:bg-navy-800 dark:text-slate-300">
                      {doc.categoryGroup} • {doc.documentType}
                    </span>
                    <span
                      className={`shrink-0 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${doc.expiryMeta.colorClass}`}
                    >
                      {doc.expiryMeta.label}
                    </span>
                  </div>

                  <div>
                    <Link
                      href={`/documents/${doc.id}`}
                      className="text-base font-semibold text-slate-900 hover:text-electric-500 dark:text-white transition"
                    >
                      {doc.title}
                    </Link>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Holder: <span className="font-medium text-slate-700 dark:text-slate-300">{doc.holderName}</span>
                      {doc.documentNumber ? ` • #${doc.documentNumber}` : ""}
                    </p>
                  </div>

                  <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1">
                    <div>
                      {doc.dateType.replaceAll("_", " ")}:{" "}
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {doc.isPermanent
                          ? "Permanent (No Expiry)"
                          : doc.expiryDate
                            ? new Date(doc.expiryDate).toLocaleDateString("en-IN", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              })
                            : "Not specified"}
                      </span>
                    </div>
                    {doc.familyMember && (
                      <div>
                        Assigned Family: {doc.familyMember.fullName} ({doc.familyMember.relationship})
                      </div>
                    )}
                    {doc.employee && (
                      <div>
                        Employee/Branch: {doc.employee.fullName} ({doc.employee.branch})
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-3">
                  <Link
                    href={`/documents/${doc.id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-electric-500 hover:underline"
                  >
                    Inspect & Renew <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    onClick={() => handleDelete(doc.id, doc.title)}
                    className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50 transition"
                    title="Delete document"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
