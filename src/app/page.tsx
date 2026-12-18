import Link from "next/link";
import {
  ShieldAlert,
  ScanText,
  BellRing,
  CreditCard,
  Sparkles,
  Users,
  Building2,
  Lock,
  CheckCircle2,
  ArrowRight,
  Calendar,
  Bot,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-slate-900 dark:bg-navy-950 dark:text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-navy-950/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 py-4">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-electric-500 to-cyanbrand-500 text-white shadow">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-navy-900 dark:text-white">
              ExpireAlert <span className="text-electric-500">AI</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a href="#features" className="hover:text-electric-500 transition">Features</a>
            <a href="#categories" className="hover:text-electric-500 transition">Categories</a>
            <a href="#security" className="hover:text-electric-500 transition">Security</a>
            <a href="#workspaces" className="hover:text-electric-500 transition">Workspaces</a>
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/login" className="btn-secondary text-sm py-2 px-4">
              Sign In
            </Link>
            <Link href="/register" className="btn-primary text-sm py-2 px-4">
              Get Started <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-navy-900 text-white py-20 sm:py-28">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(6,182,212,0.16),transparent_45%),radial-gradient(circle_at_bottom_left,rgba(37,99,235,0.22),transparent_50%)]" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyanbrand-400/30 bg-cyanbrand-500/10 px-3.5 py-1.5 text-xs font-semibold text-cyanbrand-400">
              <Sparkles className="h-3.5 w-3.5" />
              AI-Powered Document Expiry, Renewal & AutoPay Platform
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-tight">
              Never Miss an Expiry.{" "}
              <span className="text-cyanbrand-400">Never Forget a Payment.</span>
            </h1>
            <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
              One encrypted command center for individuals, families, and businesses to scan documents
              with AI/OCR, automate multi-stage expiry alerts, track recurring AutoPay commitments, and
              complete renewals without last-minute panic.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/register" className="btn-primary px-6 py-3 text-sm font-semibold">
                Create Free Vault <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10 transition"
              >
                Sign In to Demo Account
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-6 pt-3 text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-cyanbrand-400" /> AES-256-GCM Encrypted Vault
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-cyanbrand-400" /> 90 / 60 / 30 / 15 / 7 / 3 / 0d Alerts
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-cyanbrand-400" /> English, हिन्दी & ગુજરાતી AI
              </span>
            </div>
          </div>

          {/* Live Preview Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-white/15 bg-navy-800/90 p-5 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Urgent Attention Required
                </span>
                <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                  Live Engine
                </span>
              </div>
              <div className="space-y-2.5">
                {[
                  {
                    title: "Fire Safety Certificate — Surat Branch",
                    tag: "Urgent (7d left)",
                    badge: "bg-orange-500/20 text-orange-300 border-orange-500/30",
                  },
                  {
                    title: "Gujarat Driving Licence (LMV)",
                    tag: "Urgent (12d left)",
                    badge: "bg-orange-500/20 text-orange-300 border-orange-500/30",
                  },
                  {
                    title: "HDFC Bank Tax Saver FD Maturity",
                    tag: "Upcoming (19d left)",
                    badge: "bg-amber-500/20 text-amber-300 border-amber-500/30",
                  },
                  {
                    title: "Home Loan EMI — SBI Auto-Debit",
                    tag: "AutoPay in 5d",
                    badge: "bg-cyanbrand-500/20 text-cyanbrand-300 border-cyanbrand-500/30",
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-navy-900/70 px-3.5 py-2.5"
                  >
                    <span className="text-xs font-medium text-slate-200 truncate pr-2">
                      {item.title}
                    </span>
                    <span className={`shrink-0 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${item.badge}`}>
                      {item.tag}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Modules */}
      <section id="features" className="py-20 mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-3xl font-bold tracking-tight">Built for Real Compliance & Everyday Peace of Mind</h2>
          <p className="mt-3 text-slate-600 dark:text-slate-400">
            Every workflow runs on a real relational database, encrypted private storage, and scheduled reminder jobs.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              icon: ScanText,
              title: "AI Document Scanner & OCR",
              desc: "Upload PDF, JPG, or PNG. Extracts document type, holder name, document number, and dates without ever inventing missing expiry dates.",
            },
            {
              icon: BellRing,
              title: "Multi-Stage Expiry Engine",
              desc: "Automated backend scheduler triggers alerts at 90, 60, 30, 15, 7, 3, and 0 days with delivery logs and retry handling.",
            },
            {
              icon: CreditCard,
              title: "AutoPay & Recurring Manager",
              desc: "Track OTT, EMIs, electricity, rent, insurance, and FASTag with payment history. Never stores UPI PINs, CVVs, or raw card numbers.",
            },
            {
              icon: Sparkles,
              title: "Smart Renewal Assistant",
              desc: "Step-by-step renewal checklists, required documents, and verified government links with source & last-verified dates.",
            },
            {
              icon: Calendar,
              title: "Unified Deadline Calendar",
              desc: "Monthly and weekly calendar merging document expiries, FD/RD maturities, EMIs, and custom events with .ics export.",
            },
            {
              icon: Bot,
              title: "Multilingual ExpireAlert Assistant",
              desc: "Ask questions in English, Hindi, or Gujarati grounded strictly in the records you are authorized to view.",
            },
          ].map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="card-surface p-6 space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-electric-500/10 text-electric-500">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold">{f.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="py-16 bg-slate-100/70 dark:bg-navy-900/60 border-y border-slate-200 dark:border-slate-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold mb-8">25 Supported Document Categories & 7 Date Types</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="card-surface p-6">
              <h3 className="font-semibold text-electric-500 mb-3">Personal Documents (11)</h3>
              <ul className="text-sm text-slate-600 dark:text-slate-300 space-y-1.5">
                <li>• Income Certificate & Non-Criminal Certificate</li>
                <li>• Passport & Visa Expiry</li>
                <li>• Driving Licence, PUC Certificate & FASTag</li>
                <li>• Student Pass / ID, Medical & NOC Certificates</li>
                <li>• Other Government Certificates</li>
              </ul>
            </div>
            <div className="card-surface p-6">
              <h3 className="font-semibold text-cyanbrand-500 mb-3">Business Documents (7)</h3>
              <ul className="text-sm text-slate-600 dark:text-slate-300 space-y-1.5">
                <li>• FSSAI Licence & Business NOC</li>
                <li>• Shop & Establishment Licence</li>
                <li>• Business Registration (Permanent / GST / Udyam)</li>
                <li>• Fire Safety Certificate & Commercial Insurance</li>
                <li>• Other Business Compliance Documents</li>
              </ul>
            </div>
            <div className="card-surface p-6">
              <h3 className="font-semibold text-emerald-600 dark:text-emerald-400 mb-3">Financial Commitments (7)</h3>
              <ul className="text-sm text-slate-600 dark:text-slate-300 space-y-1.5">
                <li>• Fixed Deposit (FD) & Recurring Deposit (RD) Maturity</li>
                <li>• ATM / Debit Card & Credit Card Expiry</li>
                <li>• Insurance Premium & Loan EMI Due Dates</li>
                <li>• Other Financial Commitments</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Workspaces & Security */}
      <section id="workspaces" className="py-16 mx-auto max-w-7xl px-4 sm:px-6 grid md:grid-cols-2 gap-8">
        <div className="card-surface p-6 space-y-4">
          <div className="flex items-center gap-3">
            <Users className="h-6 w-6 text-electric-500" />
            <Building2 className="h-6 w-6 text-cyanbrand-500" />
            <h3 className="text-xl font-bold">Personal, Family & Business Workspaces</h3>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Switch seamlessly between your Personal Vault, Family Vault (assign renewals to family members), and
            Business Compliance Workspace (branch-wise licences, employee records, and role-based permissions for
            Owners, Admins, and Members).
          </p>
        </div>

        <div id="security" className="card-surface p-6 space-y-4">
          <div className="flex items-center gap-3">
            <Lock className="h-6 w-6 text-emerald-500" />
            <h3 className="text-xl font-bold">Zero-Trust Document Security</h3>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Files are encrypted at rest with AES-256-GCM inside private storage, accessed strictly via
            HMAC-signed 5-minute links, protected by workspace RBAC, rate limiting, and immutable audit logs.
          </p>
        </div>
      </section>

      <footer className="border-t border-slate-200 dark:border-slate-800 py-8 text-center text-xs text-slate-500 dark:text-slate-400">
        ExpireAlert AI — Never Miss an Expiry. Never Forget a Payment.
      </footer>
    </div>
  );
}
