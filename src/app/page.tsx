import Link from "next/link";
import {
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
  ShieldCheck,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F4F6FA] text-slate-900 dark:bg-navy-950 dark:text-slate-100">
      {/* Top Civic Accent Strip */}
      <div className="civic-topbar-strip h-1.5 w-full" />

      {/* Utility Strip */}
      <div className="bg-navy-950 text-slate-300 text-[11px] border-b border-white/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 py-1.5">
          <span className="font-medium tracking-wide">
            DIGITAL COMPLIANCE & DOCUMENT EXPIRY PORTAL • AES-256-GCM ENCRYPTED
          </span>
          <span className="hidden sm:inline text-amber-400 font-semibold">
            English • हिन्दी • ગુજરાતી
          </span>
        </div>
      </div>

      {/* Main Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-navy-700/80 dark:bg-navy-900/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 py-3.5">
          <Link href="/">
            <BrandLogo size="md" showSubtitle />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-slate-700 dark:text-slate-200">
            <a href="#features" className="hover:text-navy-900 dark:hover:text-amber-400 transition">
              Services
            </a>
            <a href="#categories" className="hover:text-navy-900 dark:hover:text-amber-400 transition">
              Document Registry
            </a>
            <a href="#workspaces" className="hover:text-navy-900 dark:hover:text-amber-400 transition">
              Workspaces
            </a>
            <a href="#security" className="hover:text-navy-900 dark:hover:text-amber-400 transition">
              Security Standard
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/login" className="btn-secondary text-sm py-2 px-4">
              Portal Sign In
            </Link>
            <Link href="/register" className="btn-primary text-sm py-2 px-4">
              Register Vault <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section — Official Civic Navy + Saffron Gold + Emerald */}
      <section className="relative overflow-hidden bg-navy-900 text-white py-18 sm:py-24 border-b-4 border-amber-500">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(245,158,11,0.14),transparent_42%),radial-gradient(circle_at_bottom_left,rgba(5,150,105,0.18),transparent_48%)]" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 py-6 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-md border border-amber-400/40 bg-amber-500/15 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-amber-300">
              <ShieldCheck className="h-4 w-4" />
              Official-Grade Document Expiry & AutoPay Portal
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-tight">
              Never Miss an Expiry.{" "}
              <span className="text-amber-400">Never Forget a Payment.</span>
            </h1>
            <p className="text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed">
              A unified digital compliance vault for citizens, families, and enterprises to scan official
              certificates with AI/OCR, automate 90-to-0 day renewal alerts, track recurring EMIs and
              AutoPay mandates, and manage deadlines securely.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-6 py-3 text-sm font-bold text-navy-950 shadow-md hover:bg-amber-400 transition"
              >
                Create Citizen / Business Vault <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/20 transition"
              >
                Sign In with Demo Account
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-6 pt-3 text-xs text-slate-300">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" /> AES-256-GCM Private Storage
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" /> 90 / 60 / 30 / 15 / 7 / 3 / 0d Alerts
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Zero Card PIN/CVV Storage
              </span>
            </div>
          </div>

          {/* Official Status Board Preview */}
          <div className="lg:col-span-5">
            <div className="rounded-xl border border-amber-400/30 bg-navy-950/90 p-5 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  Compliance & Renewal Desk
                </span>
                <span className="rounded bg-emerald-500/20 border border-emerald-400/30 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                  Live Scheduler
                </span>
              </div>
              <div className="space-y-2.5">
                {[
                  {
                    title: "Fire Safety NOC — Surat Branch",
                    tag: "Urgent (7d left)",
                    badge: "bg-orange-500/20 text-orange-300 border-orange-500/40",
                  },
                  {
                    title: "Driving Licence (LMV)",
                    tag: "Urgent (12d left)",
                    badge: "bg-orange-500/20 text-orange-300 border-orange-500/40",
                  },
                  {
                    title: "FSSAI State Licence Renewal",
                    tag: "Upcoming (22d left)",
                    badge: "bg-amber-500/20 text-amber-300 border-amber-500/40",
                  },
                  {
                    title: "Home Loan EMI — Bank Auto-Debit",
                    tag: "AutoPay in 5d",
                    badge: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="flex items-center justify-between rounded-lg border border-white/10 bg-navy-900 px-3.5 py-2.5"
                  >
                    <span className="text-xs font-medium text-slate-100 truncate pr-2">
                      {item.title}
                    </span>
                    <span className={`shrink-0 rounded border px-2 py-0.5 text-[11px] font-semibold ${item.badge}`}>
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
          <span className="text-xs font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400">
            Platform Modules
          </span>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-navy-900 dark:text-white">
            Built for Official Compliance & Everyday Peace of Mind
          </h2>
          <p className="mt-3 text-slate-600 dark:text-slate-400">
            Every workflow runs on a real relational database, encrypted private storage, and scheduled backend jobs.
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
              desc: "Step-by-step renewal checklists, required documents, and verified authority links with source & last-verified dates.",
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
              <div key={f.title} className="card-surface p-6 space-y-3 border-t-4 border-t-navy-900 dark:border-t-amber-500">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-900/10 text-navy-900 dark:bg-amber-500/15 dark:text-amber-400">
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
      <section id="categories" className="py-16 bg-white dark:bg-navy-900/60 border-y border-slate-200 dark:border-navy-700/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold mb-8 text-navy-900 dark:text-white">
            25 Supported Document Categories & 7 Date Types
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="card-surface p-6 border-l-4 border-l-navy-900 dark:border-l-electric-400">
              <h3 className="font-bold text-navy-900 dark:text-electric-400 mb-3">Personal Documents (11)</h3>
              <ul className="text-sm text-slate-600 dark:text-slate-300 space-y-1.5">
                <li>• Income Certificate & Non-Criminal Certificate</li>
                <li>• Passport & Visa Expiry</li>
                <li>• Driving Licence, PUC Certificate & FASTag</li>
                <li>• Student Pass / ID, Medical & NOC Certificates</li>
                <li>• Other Government Certificates</li>
              </ul>
            </div>
            <div className="card-surface p-6 border-l-4 border-l-amber-600">
              <h3 className="font-bold text-amber-700 dark:text-amber-400 mb-3">Business Documents (7)</h3>
              <ul className="text-sm text-slate-600 dark:text-slate-300 space-y-1.5">
                <li>• FSSAI Licence & Business NOC</li>
                <li>• Shop & Establishment Licence</li>
                <li>• Business Registration (Permanent / GST / Udyam)</li>
                <li>• Fire Safety Certificate & Commercial Insurance</li>
                <li>• Other Business Compliance Documents</li>
              </ul>
            </div>
            <div className="card-surface p-6 border-l-4 border-l-emerald-600">
              <h3 className="font-bold text-emerald-700 dark:text-emerald-400 mb-3">Financial Commitments (7)</h3>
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
            <Users className="h-6 w-6 text-navy-900 dark:text-amber-400" />
            <Building2 className="h-6 w-6 text-amber-600" />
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
            <Lock className="h-6 w-6 text-emerald-600" />
            <h3 className="text-xl font-bold">Zero-Trust Document Security</h3>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Files are encrypted at rest with AES-256-GCM inside private storage, accessed strictly via
            HMAC-signed 5-minute links, protected by workspace RBAC, rate limiting, and immutable audit logs.
          </p>
        </div>
      </section>

      <footer className="bg-navy-950 text-slate-400 border-t-4 border-amber-500 py-8 text-center text-xs">
        <div className="flex justify-center mb-3">
          <BrandLogo size="sm" variant="light" showSubtitle />
        </div>
        ExpireAlert AI — Independent Digital Compliance & Document Expiry Platform. Never Miss an Expiry. Never Forget a Payment.
      </footer>
    </div>
  );
}
