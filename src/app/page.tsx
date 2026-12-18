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
    <div className="min-h-screen bg-[#F6F1E7] text-[#141416] dark:bg-navy-950 dark:text-[#FAF7F2]">
      {/* Top Black & Cream Accent Strip */}
      <div className="civic-topbar-strip h-1.5 w-full" />

      {/* Utility Strip */}
      <div className="bg-[#0B0B0C] text-[#EDE4D5] text-[11px] border-b border-white/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 py-1.5">
          <span className="font-medium tracking-wide">
            DIGITAL COMPLIANCE &amp; DOCUMENT EXPIRY VAULT • AES-256-GCM ENCRYPTED
          </span>
          <span className="hidden sm:inline text-[#C8B394] font-semibold">
            English • हिन्दी • ગુજરાતી
          </span>
        </div>
      </div>

      {/* Main Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#E5DCCD] bg-[#FFFFFF]/95 backdrop-blur dark:border-navy-700 dark:bg-navy-900/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 py-3.5">
          <Link href="/">
            <BrandLogo size="md" showSubtitle />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-stone-700 dark:text-stone-200">
            <a href="#features" className="hover:text-[#141416] dark:hover:text-[#EDE4D5] transition">
              Services
            </a>
            <a href="#categories" className="hover:text-[#141416] dark:hover:text-[#EDE4D5] transition">
              Document Registry
            </a>
            <a href="#workspaces" className="hover:text-[#141416] dark:hover:text-[#EDE4D5] transition">
              Workspaces
            </a>
            <a href="#security" className="hover:text-[#141416] dark:hover:text-[#EDE4D5] transition">
              Security
            </a>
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

      {/* Hero Section — Jet Black + Warm Cream + Crisp Light White */}
      <section className="relative overflow-hidden bg-[#141416] text-[#FAF7F2] py-16 sm:py-24 border-b-4 border-[#C8B394]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(237,228,213,0.14),transparent_42%),radial-gradient(circle_at_bottom_left,rgba(200,179,148,0.12),transparent_48%)]" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 py-6 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-md border border-[#C8B394]/40 bg-[#FAF7F2]/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#EDE4D5]">
              <ShieldCheck className="h-4 w-4 text-[#DFD1BA]" />
              Document Expiry, Renewal &amp; AutoPay Platform
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-tight text-[#FFFFFF]">
              Never Miss an Expiry.{" "}
              <span className="text-[#E6D7C0]">Never Forget a Payment.</span>
            </h1>
            <p className="text-base sm:text-lg text-stone-300 max-w-2xl leading-relaxed">
              One intelligent vault for individuals, families, and businesses to scan official documents
              with AI/OCR, automate 90-to-0 day renewal alerts, track recurring EMIs and AutoPay mandates,
              and stay ahead of every deadline.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-lg bg-[#F3ECE1] px-6 py-3 text-sm font-bold text-[#141416] shadow-md hover:bg-[#FFFFFF] transition"
              >
                Create Free Vault <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-lg border border-[#C8B394]/40 bg-white/5 px-6 py-3 text-sm font-semibold text-[#FAF7F2] hover:bg-white/10 transition"
              >
                Sign In with Demo Account
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-6 pt-3 text-xs text-stone-300">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#E6D7C0]" /> AES-256-GCM Private Storage
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#E6D7C0]" /> 90 / 60 / 30 / 15 / 7 / 3 / 0d Alerts
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#E6D7C0]" /> Zero Card PIN/CVV Storage
              </span>
            </div>
          </div>

          {/* Cream & Light White Preview Card on Black Hero */}
          <div className="lg:col-span-5">
            <div className="rounded-xl border border-[#C8B394]/35 bg-[#FCFAF7] text-[#141416] p-5 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-[#E7DFD3] pb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#141416]">
                  Urgent Attention Desk
                </span>
                <span className="rounded bg-[#141416] px-2.5 py-0.5 text-[11px] font-semibold text-[#FAF7F2]">
                  Live Scheduler
                </span>
              </div>
              <div className="space-y-2.5">
                {[
                  {
                    title: "Fire Safety NOC — Surat Branch",
                    tag: "Urgent (7d left)",
                    badge: "bg-orange-100 text-orange-800 border-orange-300",
                  },
                  {
                    title: "Driving Licence (LMV)",
                    tag: "Urgent (12d left)",
                    badge: "bg-orange-100 text-orange-800 border-orange-300",
                  },
                  {
                    title: "FSSAI State Licence Renewal",
                    tag: "Upcoming (22d left)",
                    badge: "bg-amber-100 text-amber-800 border-amber-300",
                  },
                  {
                    title: "Home Loan EMI — Bank Auto-Debit",
                    tag: "AutoPay in 5d",
                    badge: "bg-[#EFE7DA] text-[#141416] border-[#D6C7B2]",
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="flex items-center justify-between rounded-lg border border-[#E7DFD3] bg-[#FFFFFF] px-3.5 py-2.5"
                  >
                    <span className="text-xs font-semibold text-[#141416] truncate pr-2">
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
          <span className="text-xs font-bold uppercase tracking-widest text-[#7A6B57] dark:text-[#C8B394]">
            Platform Modules
          </span>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#141416] dark:text-[#FAF7F2]">
            Built for Reliability &amp; Everyday Peace of Mind
          </h2>
          <p className="mt-3 text-stone-600 dark:text-stone-400">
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
              <div key={f.title} className="card-surface p-6 space-y-3 border-t-4 border-t-[#141416] dark:border-t-[#C8B394]">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F3ECE1] text-[#141416] dark:bg-navy-800 dark:text-[#EDE4D5]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold">{f.title}</h3>
                <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="py-16 bg-[#FFFFFF] dark:bg-navy-900/60 border-y border-[#E5DCCD] dark:border-navy-700">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold mb-8 text-[#141416] dark:text-[#FAF7F2]">
            25 Supported Document Categories &amp; 7 Date Types
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="card-surface bg-[#FCFAF7] p-6 border-l-4 border-l-[#141416] dark:border-l-[#EDE4D5]">
              <h3 className="font-bold text-[#141416] dark:text-[#EDE4D5] mb-3">Personal Documents (11)</h3>
              <ul className="text-sm text-stone-600 dark:text-stone-300 space-y-1.5">
                <li>• Income Certificate &amp; Non-Criminal Certificate</li>
                <li>• Passport &amp; Visa Expiry</li>
                <li>• Driving Licence, PUC Certificate &amp; FASTag</li>
                <li>• Student Pass / ID, Medical &amp; NOC Certificates</li>
                <li>• Other Government Certificates</li>
              </ul>
            </div>
            <div className="card-surface bg-[#FCFAF7] p-6 border-l-4 border-l-[#C8B394]">
              <h3 className="font-bold text-[#6E5C46] dark:text-[#DFD1BA] mb-3">Business Documents (7)</h3>
              <ul className="text-sm text-stone-600 dark:text-stone-300 space-y-1.5">
                <li>• FSSAI Licence &amp; Business NOC</li>
                <li>• Shop &amp; Establishment Licence</li>
                <li>• Business Registration (Permanent / GST / Udyam)</li>
                <li>• Fire Safety Certificate &amp; Commercial Insurance</li>
                <li>• Other Business Compliance Documents</li>
              </ul>
            </div>
            <div className="card-surface bg-[#FCFAF7] p-6 border-l-4 border-l-[#57534E]">
              <h3 className="font-bold text-stone-700 dark:text-stone-300 mb-3">Financial Commitments (7)</h3>
              <ul className="text-sm text-stone-600 dark:text-stone-300 space-y-1.5">
                <li>• Fixed Deposit (FD) &amp; Recurring Deposit (RD) Maturity</li>
                <li>• ATM / Debit Card &amp; Credit Card Expiry</li>
                <li>• Insurance Premium &amp; Loan EMI Due Dates</li>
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
            <Users className="h-6 w-6 text-[#141416] dark:text-[#EDE4D5]" />
            <Building2 className="h-6 w-6 text-[#8C765A]" />
            <h3 className="text-xl font-bold">Personal, Family &amp; Business Workspaces</h3>
          </div>
          <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
            Switch seamlessly between your Personal Vault, Family Vault (assign renewals to family members), and
            Business Compliance Workspace (branch-wise licences, employee records, and role-based permissions for
            Owners, Admins, and Members).
          </p>
        </div>

        <div id="security" className="card-surface p-6 space-y-4">
          <div className="flex items-center gap-3">
            <Lock className="h-6 w-6 text-[#141416] dark:text-[#EDE4D5]" />
            <h3 className="text-xl font-bold">Zero-Trust Document Security</h3>
          </div>
          <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
            Files are encrypted at rest with AES-256-GCM inside private storage, accessed strictly via
            HMAC-signed 5-minute links, protected by workspace RBAC, rate limiting, and immutable audit logs.
          </p>
        </div>
      </section>

      <footer className="bg-[#141416] text-stone-300 border-t-4 border-[#C8B394] py-8 text-center text-xs">
        <div className="flex justify-center mb-3">
          <BrandLogo size="sm" variant="light" showSubtitle />
        </div>
        ExpireAlert AI — Never Miss an Expiry. Never Forget a Payment.
      </footer>
    </div>
  );
}
