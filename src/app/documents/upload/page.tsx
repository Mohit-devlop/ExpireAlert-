"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import {
  DOCUMENT_CATEGORIES,
  DATE_TYPE_LABELS,
  CategoryGroup,
  DateType,
} from "@/lib/constants";
import { UploadCloud, ScanText, AlertCircle, CheckCircle2, Shield } from "lucide-react";

export default function UploadDocumentPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [scanning, setScanning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [scanBanner, setScanBanner] = useState<{
    provider: string;
    warning?: string;
    needsManualReview: string[];
    rawText: string;
  } | null>(null);
  const [error, setError] = useState("");

  // Form fields
  const [categoryGroup, setCategoryGroup] = useState<CategoryGroup>("PERSONAL");
  const [documentType, setDocumentType] = useState("Driving Licence");
  const [title, setTitle] = useState("");
  const [holderName, setHolderName] = useState("");
  const [documentNumber, setDocumentNumber] = useState("");
  const [issuingAuthority, setIssuingAuthority] = useState("");
  const [issueDate, setIssueDate] = useState("");
  const [dateType, setDateType] = useState<DateType>("EXPIRY_DATE");
  const [expiryDate, setExpiryDate] = useState("");
  const [isPermanent, setIsPermanent] = useState(false);
  const [amount, setAmount] = useState("");
  const [branch, setBranch] = useState("");
  const [reminderOffsets, setReminderOffsets] = useState("90,60,30,15,7,3,0");
  const [notes, setNotes] = useState("");
  const [extractedFields, setExtractedFields] = useState<
    Array<{ fieldName: string; fieldValue: string; confidence: number; source: string }>
  >([]);

  const filteredCategories = DOCUMENT_CATEGORIES.filter((c) => c.groupType === categoryGroup);

  const handleCategoryChange = (nextGroup: CategoryGroup) => {
    setCategoryGroup(nextGroup);
    const first = DOCUMENT_CATEGORIES.find((c) => c.groupType === nextGroup);
    if (first) {
      setDocumentType(first.name);
      setDateType(first.defaultDateType);
      setIsPermanent(first.defaultDateType === "PERMANENT_RECORD");
    }
  };

  const handleFileSelect = async (selectedFile: File | null) => {
    if (!selectedFile) return;
    setFile(selectedFile);
    setError("");
    setScanning(true);
    setScanBanner(null);

    try {
      const fd = new FormData();
      fd.append("file", selectedFile);
      const res = await fetch("/api/documents/scan", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Scan failed");
        return;
      }

      const s = data.scan;
      setScanBanner({
        provider: s.provider,
        warning: s.warning,
        needsManualReview: s.needsManualReview || [],
        rawText: s.rawText || "",
      });
      setExtractedFields(s.fields || []);

      if (s.detectedCategoryGroup) setCategoryGroup(s.detectedCategoryGroup);
      if (s.detectedDocumentType) {
        setDocumentType(s.detectedDocumentType);
        if (!title) setTitle(`${s.detectedDocumentType} (${selectedFile.name.replace(/\.[^.]+$/, "")})`);
      } else if (!title) {
        setTitle(selectedFile.name.replace(/\.[^.]+$/, ""));
      }
      if (s.detectedDateType) setDateType(s.detectedDateType);
      if (s.holderName) setHolderName(s.holderName);
      if (s.documentNumber) setDocumentNumber(s.documentNumber);
      if (s.issuingAuthority) setIssuingAuthority(s.issuingAuthority);
      if (s.issueDate) setIssueDate(s.issueDate);
      if (s.expiryDate) setExpiryDate(s.expiryDate);
      setIsPermanent(Boolean(s.isPermanent));
    } catch {
      setError("Error running OCR scan. You can still enter fields manually.");
    } finally {
      setScanning(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const metadata = {
        categoryGroup,
        documentType,
        title,
        holderName,
        documentNumber: documentNumber || null,
        issuingAuthority: issuingAuthority || null,
        issueDate: issueDate || null,
        dateType: isPermanent ? "PERMANENT_RECORD" : dateType,
        expiryDate: isPermanent ? null : expiryDate || null,
        isPermanent,
        amount: amount ? Number(amount) : null,
        branch: branch || null,
        reminderOffsets,
        notes: notes || null,
        ocrStatus: scanBanner ? "COMPLETED" : "NONE",
        ocrProvider: scanBanner?.provider || null,
        ocrRawText: scanBanner?.rawText || null,
        extractedFields: extractedFields.map((f) => ({ ...f, verified: true })),
      };

      const fd = new FormData();
      fd.append("metadata", JSON.stringify(metadata));
      if (file) fd.append("file", file);

      const res = await fetch("/api/documents", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save document");
        return;
      }
      router.push(`/documents/${data.document.id}`);
    } catch {
      setError("Network error while saving document.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell
      title="Upload & AI Scan Document"
      subtitle="Upload PDF, JPG, JPEG, or PNG — AI/OCR extracts fields for your verification"
    >
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left: Upload & OCR Status */}
        <div className="lg:col-span-5 space-y-5">
          <div className="card-surface p-6 space-y-4">
            <h2 className="text-base font-semibold flex items-center gap-2">
              <ScanText className="h-4 w-4 text-electric-500" />
              1. Upload Document for OCR
            </h2>

            <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 p-8 text-center cursor-pointer hover:border-electric-500 transition bg-slate-50/70 dark:bg-navy-800/40">
              <UploadCloud className="h-9 w-9 text-electric-500 mb-2" />
              <span className="text-sm font-semibold">
                {file ? file.name : "Click to choose PDF, JPG, JPEG, or PNG"}
              </span>
              <span className="text-xs text-slate-500 mt-1">Max 10 MB • Encrypted AES-256-GCM at rest</span>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                className="hidden"
                onChange={(e) => handleFileSelect(e.target.files?.[0] || null)}
              />
            </label>

            {scanning && (
              <div className="flex items-center gap-2.5 rounded-lg bg-electric-500/10 p-3 text-xs font-medium text-electric-600 dark:text-electric-400">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-electric-500 border-t-transparent" />
                Running OCR & AI field extraction...
              </div>
            )}

            {scanBanner && (
              <div className="space-y-3 rounded-xl border border-slate-200 dark:border-slate-800 p-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4" /> Scan Completed
                  </span>
                  <span className="text-slate-500">{scanBanner.provider}</span>
                </div>

                {scanBanner.warning && (
                  <div className="rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-900 p-2.5 text-amber-800 dark:text-amber-300 flex gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{scanBanner.warning}</span>
                  </div>
                )}

                {scanBanner.needsManualReview.length > 0 && (
                  <div className="text-slate-600 dark:text-slate-300">
                    <strong>Please verify or enter manually:</strong>{" "}
                    {scanBanner.needsManualReview.join(", ")}
                  </div>
                )}

                {scanBanner.rawText && (
                  <details className="pt-1">
                    <summary className="cursor-pointer font-medium text-electric-500">
                      View Raw OCR Text ({scanBanner.rawText.length} chars)
                    </summary>
                    <pre className="mt-2 max-h-40 overflow-auto rounded bg-slate-100 dark:bg-navy-800 p-2 text-[11px] whitespace-pre-wrap">
                      {scanBanner.rawText}
                    </pre>
                  </details>
                )}
              </div>
            )}

            <div className="flex items-start gap-2 rounded-lg bg-slate-100 dark:bg-navy-800/70 p-3 text-xs text-slate-600 dark:text-slate-400">
              <Shield className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>
                Files are stored privately outside public routes with AES-256-GCM encryption. We never
                invent an expiry date if it isn&apos;t present in your document.
              </span>
            </div>
          </div>
        </div>

        {/* Right: Verify & Save Form */}
        <div className="lg:col-span-7">
          <form onSubmit={handleSubmit} className="card-surface p-6 space-y-4">
            <h2 className="text-base font-semibold">2. Verify Extracted Details & Schedule Reminders</h2>

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300">
                {error}
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">Category Group</label>
                <select
                  value={categoryGroup}
                  onChange={(e) => handleCategoryChange(e.target.value as CategoryGroup)}
                  className="input-field"
                >
                  <option value="PERSONAL">Personal Documents</option>
                  <option value="BUSINESS">Business Documents</option>
                  <option value="FINANCIAL">Financial Documents</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Document Type</label>
                <select
                  value={documentType}
                  onChange={(e) => setDocumentType(e.target.value)}
                  className="input-field"
                >
                  {filteredCategories.map((c) => (
                    <option key={c.slug} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">Document Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Gujarat Driving Licence"
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Holder Name *</label>
                <input
                  type="text"
                  required
                  value={holderName}
                  onChange={(e) => setHolderName(e.target.value)}
                  placeholder="Full name on document"
                  className="input-field"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">Document Number</label>
                <input
                  type="text"
                  value={documentNumber}
                  onChange={(e) => setDocumentNumber(e.target.value)}
                  placeholder="Optional / extracted ID"
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Issuing Authority</label>
                <input
                  type="text"
                  value={issuingAuthority}
                  onChange={(e) => setIssuingAuthority(e.target.value)}
                  placeholder="e.g., RTO, FSSAI, HDFC Bank"
                  className="input-field"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">Date Type</label>
                <select
                  value={dateType}
                  onChange={(e) => {
                    const dt = e.target.value as DateType;
                    setDateType(dt);
                    setIsPermanent(dt === "PERMANENT_RECORD");
                  }}
                  className="input-field"
                >
                  {Object.entries(DATE_TYPE_LABELS).map(([val, label]) => (
                    <option key={val} value={val}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Issue Date</label>
                <input
                  type="date"
                  value={issueDate}
                  onChange={(e) => setIssueDate(e.target.value)}
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  {isPermanent ? "No Expiry (Permanent)" : "Expiry / Due Date"}
                </label>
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
                id="permCheck"
                type="checkbox"
                checked={isPermanent}
                onChange={(e) => setIsPermanent(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-electric-500"
              />
              <label htmlFor="permCheck" className="text-xs text-slate-600 dark:text-slate-300">
                Permanent Record (no expiry date — do not schedule expiry alerts)
              </label>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">
                  Reminder Offsets (days before expiry)
                </label>
                <input
                  type="text"
                  value={reminderOffsets}
                  onChange={(e) => setReminderOffsets(e.target.value)}
                  className="input-field font-mono text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  {categoryGroup === "FINANCIAL" ? "Amount / Maturity Value (INR)" : "Branch / Location"}
                </label>
                {categoryGroup === "FINANCIAL" ? (
                  <input
                    type="number"
                    min="0"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="e.g., 250000"
                    className="input-field"
                  />
                ) : (
                  <input
                    type="text"
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    placeholder="Optional branch name"
                    className="input-field"
                  />
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Notes</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any renewal or policy notes..."
                className="input-field"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => router.back()}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? "Encrypting & Saving..." : "Verify & Save to Vault"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
