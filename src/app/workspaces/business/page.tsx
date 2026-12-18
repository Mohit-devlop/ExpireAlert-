"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { Building2, Plus, Trash2, ShieldCheck } from "lucide-react";

interface EmployeeRow {
  id: string;
  fullName: string;
  employeeCode: string | null;
  department: string | null;
  branch: string;
  designation: string | null;
  documents: Array<{ id: string; title: string; expiryDate: string | null; isPermanent: boolean }>;
}

interface BusinessDoc {
  id: string;
  title: string;
  documentType: string;
  branch: string | null;
  expiryDate: string | null;
  isPermanent: boolean;
  employee?: { fullName: string } | null;
}

export default function BusinessWorkspacePage() {
  const [workspace, setWorkspace] = useState<{ id: string; name: string } | null>(null);
  const [employees, setEmployees] = useState<EmployeeRow[]>([]);
  const [documents, setDocuments] = useState<BusinessDoc[]>([]);
  const [branches, setBranches] = useState<string[]>([]);
  const [selectedBranch, setSelectedBranch] = useState("");
  const [loading, setLoading] = useState(true);

  const [fullName, setFullName] = useState("");
  const [employeeCode, setEmployeeCode] = useState("");
  const [department, setDepartment] = useState("");
  const [branch, setBranch] = useState("Head Office");
  const [designation, setDesignation] = useState("");
  const [error, setError] = useState("");

  const loadBusiness = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/employees", { cache: "no-store" });
      if (res.ok) {
        const d = await res.json();
        setWorkspace(d.workspace);
        setEmployees(d.employees || []);
        setDocuments(d.documents || []);
        setBranches(d.branches || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBusiness();
  }, []);

  const addEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/employees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        workspaceId: workspace?.id,
        fullName,
        employeeCode,
        department,
        branch,
        designation,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to add employee");
      return;
    }
    setFullName("");
    setEmployeeCode("");
    setDepartment("");
    setDesignation("");
    loadBusiness();
  };

  const removeEmployee = async (id: string) => {
    if (!confirm("Remove this employee record?")) return;
    await fetch(`/api/employees?id=${id}`, { method: "DELETE" });
    loadBusiness();
  };

  const filteredDocs = selectedBranch
    ? documents.filter((d) => (d.branch || "Head Office") === selectedBranch)
    : documents;

  const expiredCount = filteredDocs.filter(
    (d) => !d.isPermanent && d.expiryDate && new Date(d.expiryDate) < new Date()
  ).length;
  const complianceRate =
    filteredDocs.length === 0
      ? 100
      : Math.round(((filteredDocs.length - expiredCount) / filteredDocs.length) * 100);

  return (
    <AppShell
      title="Business Compliance Workspace"
      subtitle={workspace ? `${workspace.name} • Branch-wise licences, fire safety, and employee compliance` : "Business Compliance"}
    >
      <div className="space-y-6">
        {/* Compliance Summary */}
        <div className="grid sm:grid-cols-4 gap-4">
          <div className="card-surface p-4">
            <div className="text-xs text-slate-500">Compliance Readiness</div>
            <div className="text-2xl font-bold text-emerald-600 mt-1 flex items-center gap-2">
              <ShieldCheck className="h-5 w-5" /> {complianceRate}%
            </div>
          </div>
          <div className="card-surface p-4">
            <div className="text-xs text-slate-500">Active Branches</div>
            <div className="text-2xl font-bold mt-1">{branches.length}</div>
          </div>
          <div className="card-surface p-4">
            <div className="text-xs text-slate-500">Employees Tracked</div>
            <div className="text-2xl font-bold mt-1">{employees.length}</div>
          </div>
          <div className="card-surface p-4">
            <div className="text-xs text-slate-500">Compliance Documents</div>
            <div className="text-2xl font-bold mt-1">{filteredDocs.length}</div>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-6">
            {/* Branch Filter & Licences */}
            <div className="card-surface p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-semibold">Branch-wise Compliance Documents</h2>
                <select
                  value={selectedBranch}
                  onChange={(e) => setSelectedBranch(e.target.value)}
                  className="input-field w-auto py-1.5 text-xs"
                >
                  <option value="">All Branches</option>
                  {branches.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              {loading ? (
                <p className="text-xs text-slate-500">Loading compliance records...</p>
              ) : filteredDocs.length === 0 ? (
                <p className="text-xs text-slate-500">No business compliance documents found in this workspace.</p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {filteredDocs.map((doc) => (
                    <div key={doc.id} className="py-2.5 flex items-center justify-between gap-3">
                      <div>
                        <Link href={`/documents/${doc.id}`} className="font-semibold text-sm hover:text-electric-500">
                          {doc.title}
                        </Link>
                        <div className="text-slate-500">
                          {doc.documentType} • Branch: {doc.branch || "Head Office"}
                          {doc.employee ? ` • Owner: ${doc.employee.fullName}` : ""}
                        </div>
                      </div>
                      <span className="font-medium shrink-0">
                        {doc.isPermanent
                          ? "Permanent"
                          : doc.expiryDate
                            ? new Date(doc.expiryDate).toLocaleDateString("en-IN")
                            : "No Date"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Employees Table */}
            <div className="card-surface p-5 space-y-3">
              <h2 className="text-base font-semibold">Employees & Compliance Owners</h2>
              {employees.length === 0 ? (
                <p className="text-xs text-slate-500">No employees added yet.</p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {employees.map((emp) => (
                    <div key={emp.id} className="py-2.5 flex items-center justify-between">
                      <div>
                        <div className="font-semibold text-sm">
                          {emp.fullName}{" "}
                          {emp.employeeCode && (
                            <span className="text-xs font-mono text-slate-400">({emp.employeeCode})</span>
                          )}
                        </div>
                        <div className="text-slate-500">
                          {emp.designation || "Staff"} • {emp.department || "General"} • Branch: {emp.branch}
                        </div>
                      </div>
                      <button onClick={() => removeEmployee(emp.id)} className="text-slate-400 hover:text-red-600 p-1">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-4">
            <form onSubmit={addEmployee} className="card-surface p-5 space-y-3.5">
              <h2 className="text-base font-semibold flex items-center gap-2">
                <Building2 className="h-4 w-4 text-electric-500" /> Add Employee
              </h2>
              {error && (
                <div className="rounded bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
                  {error}
                </div>
              )}
              <div>
                <label className="block text-xs font-medium mb-1">Full Name</label>
                <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="input-field" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Employee Code</label>
                  <input value={employeeCode} onChange={(e) => setEmployeeCode(e.target.value)} placeholder="EMP-105" className="input-field" />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Branch</label>
                  <input required value={branch} onChange={(e) => setBranch(e.target.value)} className="input-field" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Department</label>
                <input value={department} onChange={(e) => setDepartment(e.target.value)} className="input-field" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Designation</label>
                <input value={designation} onChange={(e) => setDesignation(e.target.value)} className="input-field" />
              </div>
              <button type="submit" className="btn-primary w-full">
                <Plus className="h-4 w-4" /> Add Employee
              </button>
            </form>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
