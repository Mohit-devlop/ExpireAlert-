"use client";

import React, { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { Bot, Send, Languages } from "lucide-react";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  mode?: string;
}

const SAMPLE_PROMPTS = [
  "Which documents expire next month?",
  "When does my passport expire?",
  "Show all payments due this week.",
  "Which documents are already expired?",
  "Show my upcoming FD maturities.",
  "Which family member has an expiring document?",
  "How many business licences need renewal?",
];

export default function AssistantPage() {
  const [language, setLanguage] = useState<"en" | "hi" | "gu">("en");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hello! I am ExpireAlert Assistant. Ask me about your upcoming document expiries, payments due this week, FD maturities, family renewals, or business compliance — in English, Hindi, or Gujarati.",
    },
  ]);

  const askQuestion = async (questionText: string) => {
    const q = questionText.trim();
    if (!q || loading) return;
    setInput("");
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: "user", content: q }]);
    setLoading(true);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: q, language }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: res.ok ? data.reply : data.error || "Failed to answer.",
          mode: data.mode,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell
      title="ExpireAlert Assistant"
      subtitle="Grounded strictly in your authorized documents, workspaces, and recurring payments"
      actions={
        <div className="flex items-center gap-1.5">
          <Languages className="h-4 w-4 text-slate-400" />
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as "en" | "hi" | "gu")}
            className="input-field w-auto py-1 text-xs"
          >
            <option value="en">English</option>
            <option value="hi">हिन्दी (Hindi)</option>
            <option value="gu">ગુજરાતી (Gujarati)</option>
          </select>
        </div>
      }
    >
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 card-surface flex flex-col h-[70vh]">
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap ${
                    m.role === "user"
                      ? "bg-electric-500 text-white"
                      : "bg-slate-100 text-slate-800 dark:bg-navy-800 dark:text-slate-100"
                  }`}
                >
                  {m.role === "assistant" && (
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-electric-500 mb-1">
                      <Bot className="h-3.5 w-3.5" /> ExpireAlert Assistant
                      {m.mode && <span className="text-slate-400 font-normal">• {m.mode}</span>}
                    </div>
                  )}
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="text-xs text-slate-500 animate-pulse">Querying authorized vault records...</div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              askQuestion(input);
            }}
            className="border-t border-slate-200 dark:border-slate-800 p-3 flex gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about expiries, passports, FD maturities, or payments..."
              className="input-field flex-1"
            />
            <button type="submit" disabled={loading} className="btn-primary px-4">
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>

        <div className="lg:col-span-4 space-y-4">
          <div className="card-surface p-5 space-y-3">
            <h3 className="text-sm font-semibold">Suggested Questions</h3>
            <div className="space-y-2">
              {SAMPLE_PROMPTS.map((q) => (
                <button
                  key={q}
                  onClick={() => askQuestion(q)}
                  className="w-full text-left rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs hover:border-electric-500 hover:bg-electric-500/5 transition"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
