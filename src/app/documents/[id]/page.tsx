"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import {
  ArrowLeft,
  Download,
  ExternalLink,
  Save,
  Trash2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

interface DocDetail {
  id: string;
  title: string;
  categoryGroup: string;
  documentType: string;
  holderName: string;
  documentNumber: string | null;
  issuingAuthority: string | null;
  issueDate: string | null;
  dateType: string;
  expiryDate: string | null;
  isPermanent: boolean;
  reminderOffsets: string;
  notes: string | null;
  fileName: string | null;
  ocrProvider: string | null;
  signedFileUrl: string | null;
  expiryMeta: { label: string; colorClass: string };
  extractedFields: Array<{ id: string; fieldName: string; fieldValue: string; confidence: number; source: string }>;
  guidance: {
    whyNeeded: string;
    officialUrl: string | null;
    sourceName: string;
    lastVerifiedDate: string;
    requiredDocuments: string[];
    checklist: string[];
  };
}

export default function DocumentDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [doc, setDoc] = useState<DocDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const [title, setTitle] = useState("");
  const [holderName, setHolderName] = useState("");
  const [documentNumber, setDocumentNumber] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [isPermanent, setIsPermanent] = useState(false);
  const [reminderOffsets, setReminderOffsets] = useState("90,60,30,15,7,3,0");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`/api/documents/${params.id}`, { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          const d: DocDetail = data.document;
          setDoc(d);
          setTitle(d.title);
          setHolderName(d.holderName);
          setDocumentNumber(d.documentNumber || "");
          setExpiryDate(d.expiryDate ? d.expiryDate.slice(0, 10) : "");
          setIsPermanent(d.isPermanent);
          setReminderOffsets(d.reminderOffsets);
          setNotes(d.notes || "");
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [params.id]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    const res = await fetch(`/api/documents/${params.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        holderName,
        documentNumber: documentNumber || null,
        expiryDate: isPermanent ? null : expiryDate || null,
        isPermanent,
        reminderOffsets,
        notes: notes || null,
      }),
    });
    setSaving(false);
    if (res.ok) {
      setMsg("Document changes saved and calendar updated.");
    } else {
      setMsg("Failed to save updates.");
    }
  };

  const handleDelete = async () => {
    if (!confirm("Permanently delete this document and encrypted file?")) return;
    const res = await fetch(`/api/documents/${params.id}`, { method: "DELETE" });
    if (res.ok) router.push("/documents");
  };

  return (
    <AppShell
      title={doc?.title || "Document Details"}
      subtitle={doc ? `${doc.categoryGroup} • ${doc.documentType}` : ""}
      actions={
        <Link href="/documents" className="btn-secondary py-1.5 px-3 text-xs">
          <ArrowLeft className="h-3.5 w-3.5" /> Back
        </Link>
      }
    >
      {loading ? (
        <div className="card-surface p-8 text-center text-sm text-slate-500">Loading document...</div>
      ) : !doc ? (
        <div className="card-surface p-8 text-center text-sm">Document not found.</div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-6">
            <form onSubmit={handleSave} className="card-surface p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold">Verified Record Details</h2>
                <span className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${doc.expiryMeta.colorClass}`}>
                  {doc.expiryMeta.label}
                </span>
              </div>

              {msg && (
                <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900 px-3.5 py-2 text-xs text-emerald-700 dark:text-emerald-300">
                  {msg}
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Title</label>
                  <input value={title} onChange={(e) => setTitle(e.target.value)} className="input-field" required />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Holder Name</label>
                  <input value={holderName} onChange={(e) => setHolderName(e.target.value)} className="input-field" required />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Document Number</label>
                  <input value={documentNumber} onChange={(e) => setDocumentNumber(e.target.value)} className="input-field" />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Expiry / Due Date</label>
                  <input
                    type="date"
                    disabled={isPermanent}
                    value={isPermanent ? "" : expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className="input-field disabled:opacity-50"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  id="permEdit"
                  type="checkbox"
                  checked={isPermanent}
                  onChange={(e) => setIsPermanent(e.target.checked)}
                />
                <label htmlFor="permEdit" className="text-xs">Permanent record (no expiry date)</label>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Reminder Schedule (days before)</label>
                <input
                  value={reminderOffsets}
                  onChange={(e) => setReminderOffsets(e.target.value)}
                  className="input-field font-mono text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Notes</label>
                <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className="input-field" />
              </div>

              <div className="flex items-center justify-between pt-2">
                <button type="button" onClick={handleDelete} className="btn-secondary text-red-600 border-red-200 hover:bg-red-50">
                  <Trash2 className="h-4 w-4" /> Delete Document
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>

            {doc.extractedFields.length > 0 && (
              <div className="card-surface p-6 space-y-3">
                <h3 className="text-sm font-semibold">OCR / AI Extracted Fields</h3>
                <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {doc.extractedFields.map((f) => (
                    <div key={f.id} className="py-2 flex items-center justify-between">
                      <span className="font-medium text-slate-600 dark:text-slate-300">{f.fieldName}</span>
                      <span className="font-mono">{f.fieldValue}</span>
                      <span className="text-slate-400">
                        {Math.round(f.confidence * 100)}% ({f.source})
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 space-y-6">
            {/* Encrypted File Access */}
            <div className="card-surface p-6 space-y-3">
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                Private Encrypted File Access
              </h3>
              {doc.signedFileUrl ? (
                <div className="space-y-3">
                  <p className="text-xs text-slate-500">
                    File: <strong>{doc.fileName}</strong>. Time-limited signed URL expires in 5 minutes.
                  </p>
                  <a
                    href={doc.signedFileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-primary w-full text-xs"
                  >
                    <Download className="h-4 w-4" /> Open / Download Encrypted File
                  </a>
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  No file binary attached to this record (metadata-only entry).
                </p>
              )}
            </div>

            {/* Renewal Guidance */}
            <div className="card-surface p-6 space-y-3">
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-electric-500" />
                Smart Renewal Guidance
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {doc.guidance.whyNeeded}
              </p>
              <div className="text-xs">
                <div className="font-semibold mb-1">Required Documents:</div>
                <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-400">
                  {doc.guidance.requiredDocuments.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="border-t border-slate-100 dark:border-slate-800 pt-3 text-[11px] text-slate-500 space-y-1">
                <div>Source: {doc.guidance.sourceName}</div>
                <div>Last Verified: {doc.guidance.lastVerifiedDate}</div>
                {doc.guidance.officialUrl && (
                  <a
                    href={doc.guidance.officialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-electric-500 hover:underline pt-1"
                  >
                    Visit Official Portal <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
