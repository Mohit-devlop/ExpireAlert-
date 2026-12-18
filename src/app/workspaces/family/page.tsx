"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { Users, Plus, Trash2, FileText } from "lucide-react";

interface FamilyMember {
  id: string;
  fullName: string;
  relationship: string;
  email: string | null;
  phone: string | null;
  documents: Array<{ id: string; title: string; documentType: string; expiryDate: string | null }>;
  renewalTasks: Array<{ id: string; status: string; document: { title: string; expiryDate: string | null } }>;
}

export default function FamilyWorkspacePage() {
  const [workspace, setWorkspace] = useState<{ id: string; name: string } | null>(null);
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [loading, setLoading] = useState(true);

  const [fullName, setFullName] = useState("");
  const [relationship, setRelationship] = useState("Spouse");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");

  const loadFamily = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/family", { cache: "no-store" });
      if (res.ok) {
        const d = await res.json();
        setWorkspace(d.workspace);
        setMembers(d.members || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFamily();
  }, []);

  const addMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/family", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        workspaceId: workspace?.id,
        fullName,
        relationship,
        email,
        phone,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to add family member");
      return;
    }
    setFullName("");
    setEmail("");
    setPhone("");
    loadFamily();
  };

  const removeMember = async (id: string) => {
    if (!confirm("Remove this family member profile?")) return;
    await fetch(`/api/family?id=${id}`, { method: "DELETE" });
    loadFamily();
  };

  return (
    <AppShell
      title="Family Workspace"
      subtitle={workspace ? `${workspace.name} • Member documents & renewal responsibilities` : "Create & manage your Family Vault"}
    >
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-4">
          {loading ? (
            <div className="card-surface p-8 text-center text-sm text-slate-500">Loading family workspace...</div>
          ) : members.length === 0 ? (
            <div className="card-surface p-10 text-center space-y-2">
              <Users className="h-9 w-9 text-electric-500 mx-auto" />
              <h3 className="text-base font-semibold">No family members added yet</h3>
              <p className="text-sm text-slate-500">
                Add family members on the right to organize passports, licences, and insurance renewals per member.
              </p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {members.map((m) => (
                <div key={m.id} className="card-surface p-5 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-base font-semibold">{m.fullName}</div>
                      <div className="text-xs text-electric-500 font-medium">{m.relationship}</div>
                      {(m.email || m.phone) && (
                        <div className="text-[11px] text-slate-500 mt-1">
                          {m.email} {m.phone ? `• ${m.phone}` : ""}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => removeMember(m.id)}
                      className="text-slate-400 hover:text-red-600 p-1"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="border-t border-slate-100 dark:border-slate-800 pt-3 space-y-1.5">
                    <div className="text-xs font-semibold">
                      Assigned Documents ({m.documents.length})
                    </div>
                    {m.documents.length === 0 ? (
                      <p className="text-xs text-slate-400">No documents linked yet.</p>
                    ) : (
                      m.documents.map((doc) => (
                        <Link
                          key={doc.id}
                          href={`/documents/${doc.id}`}
                          className="flex items-center justify-between text-xs rounded-lg bg-slate-50 dark:bg-navy-800 px-2.5 py-1.5 hover:text-electric-500"
                        >
                          <span className="truncate flex items-center gap-1.5">
                            <FileText className="h-3.5 w-3.5 shrink-0" /> {doc.title}
                          </span>
                          <span className="text-[11px] text-slate-500 shrink-0">
                            {doc.expiryDate
                              ? new Date(doc.expiryDate).toLocaleDateString("en-IN")
                              : "Permanent"}
                          </span>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-4">
          <form onSubmit={addMember} className="card-surface p-5 space-y-4">
            <h2 className="text-base font-semibold flex items-center gap-2">
              <Plus className="h-4 w-4 text-electric-500" /> Add Family Member
            </h2>
            {error && (
              <div className="rounded bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
                {error}
              </div>
            )}
            <div>
              <label className="block text-xs font-medium mb-1">Full Name</label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g., Meera Patel"
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Relationship</label>
              <select value={relationship} onChange={(e) => setRelationship(e.target.value)} className="input-field">
                <option value="Spouse">Spouse</option>
                <option value="Parent">Parent</option>
                <option value="Child">Child</option>
                <option value="Sibling">Sibling</option>
                <option value="Self">Self</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Email (Optional)</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Phone (Optional)</label>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="input-field" />
            </div>
            <button type="submit" className="btn-primary w-full">
              Add Family Member
            </button>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
