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
    <div className="min-h-screen bg-[#FCFBF8] text-[#2F2720] dark:bg-navy-950 dark:text-[#FAF7F2]">
      {/* Top Cream-White Accent Strip */}
      <div className="civic-topbar-strip h-1.5 w-full" />

      {/* Utility Strip */}
      <div className="bg-[#F3EBDD] text-[#5C4E41] text-[11px] border-b border-[#E4D8C5] dark:bg-navy-900 dark:text-stone-300 dark:border-navy-700">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 py-1.5">
          <span className="font-semibold tracking-wide">
            DIGITAL COMPLIANCE &amp; DOCUMENT EXPIRY VAULT • AES-256-GCM ENCRYPTED
          </span>
          <span className="hidden sm:inline text-[#7D6449] dark:text-[#DFD1BA] font-semibold">
            English • हिन्दी • ગુજરાતી
          </span>
        </div>
      </div>

      {/* Main Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#E8DFD1] bg-[#FFFFFF]/95 backdrop-blur dark:border-navy-700 dark:bg-navy-900/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 py-3.5">
          <Link href="/">
            <BrandLogo size="md" showSubtitle />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-[#5C4E41] dark:text-stone-200">
            <a href="#features" className="hover:text-[#7D6449] dark:hover:text-[#EDE4D5] transition">
              Services
            </a>
            <a href="#categories" className="hover:text-[#7D6449] dark:hover:text-[#EDE4D5] transition">
              Document Registry
            </a>
            <a href="#workspaces" className="hover:text-[#7D6449] dark:hover:text-[#EDE4D5] transition">
              Workspaces
            </a>
            <a href="#security" className="hover:text-[#7D6449] dark:hover:text-[#EDE4D5] transition">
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

      {/* Hero Section — Bright Light White & Warm Cream */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#FFFFFF] via-[#F7F1E7] to-[#EFE5D5] text-[#2F2720] dark:from-navy-900 dark:via-navy-950 dark:to-navy-900 dark:text-[#FAF7F2] py-16 sm:py-24 border-b border-[#E4D8C5] dark:border-navy-700">
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 py-6 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-md border border-[#D8C8B0] bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#7D6449] shadow-sm dark:bg-navy-800 dark:border-navy-700 dark:text-[#EDE4D5]">
              <ShieldCheck className="h-4 w-4 text-[#8C7153]" />
              Document Expiry, Renewal &amp; AutoPay Platform
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-tight text-[#241E18] dark:text-[#FFFFFF]">
              Never Miss an Expiry.{" "}
              <span className="text-[#7D6449] dark:text-[#DFD1BA]">Never Forget a Payment.</span>
            </h1>
            <p className="text-base sm:text-lg text-[#5C4E41] dark:text-stone-300 max-w-2xl leading-relaxed">
              One intelligent vault for individuals, families, and businesses to scan official documents
              with AI/OCR, automate 90-to-0 day renewal alerts, track recurring EMIs and AutoPay mandates,
              and stay ahead of every deadline.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/register" className="btn-primary px-6 py-3 text-sm font-bold">
                Create Free Vault <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/login" className="btn-secondary px-6 py-3 text-sm font-semibold">
                Sign In with Demo Account
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-6 pt-3 text-xs text-[#6E5C4A] dark:text-stone-300">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#8C7153]" /> AES-256-GCM Private Storage
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#8C7153]" /> 90 / 60 / 30 / 15 / 7 / 3 / 0d Alerts
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#8C7153]" /> Zero Card PIN/CVV Storage
              </span>
            </div>
          </div>

          {/* Crisp Light White & Warm Cream Preview Card */}
          <div className="lg:col-span-5">
            <div className="rounded-xl border border-[#DFD2BE] bg-[#FFFFFF] dark:bg-navy-900 dark:border-navy-700 p-5 shadow-lg space-y-4">
              <div className="flex items-center justify-between border-b border-[#EFE6D8] dark:border-navy-700 pb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#2F2720] dark:text-[#FAF7F2]">
                  Urgent Attention Desk
                </span>
                <span className="rounded bg-[#F3EBDD] border border-[#DECFAF] px-2.5 py-0.5 text-[11px] font-semibold text-[#67513A]">
                  Live Scheduler
                </span>
              </div>
              <div className="space-y-2.5">
                {[
                  {
                    title: "Fire Safety NOC — Surat Branch",
                    tag: "Urgent (7d left)",
                    badge: "bg-orange-50 text-orange-800 border-orange-200",
                  },
                  {
                    title: "Driving Licence (LMV)",
                    tag: "Urgent (12d left)",
                    badge: "bg-orange-50 text-orange-800 border-orange-200",
                  },
                  {
                    title: "FSSAI State Licence Renewal",
                    tag: "Upcoming (22d left)",
                    badge: "bg-amber-50 text-amber-800 border-amber-200",
                  },
                  {
                    title: "Home Loan EMI — Bank Auto-Debit",
                    tag: "AutoPay in 5d",
                    badge: "bg-[#F5EFE4] text-[#5C4E41] border-[#DDD0BC]",
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="flex items-center justify-between rounded-lg border border-[#EFE6D8] bg-[#FCFBF8] dark:bg-navy-800 dark:border-navy-700 px-3.5 py-2.5"
                  >
                    <span className="text-xs font-semibold text-[#2F2720] dark:text-[#FAF7F2] truncate pr-2">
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
          <span className="text-xs font-bold uppercase tracking-widest text-[#8C7153] dark:text-[#C8B394]">
            Platform Modules
          </span>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#241E18] dark:text-[#FAF7F2]">
            Built for Reliability &amp; Everyday Peace of Mind
          </h2>
          <p className="mt-3 text-[#6E5C4A] dark:text-stone-400">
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
              <div key={f.title} className="card-surface p-6 space-y-3 border-t-4 border-t-[#C8B394]">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F5EFE4] text-[#7D6449] dark:bg-navy-800 dark:text-[#EDE4D5]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold">{f.title}</h3>
                <p className="text-sm text-[#6E5C4A] dark:text-stone-400 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="py-16 bg-[#F6F0E5] dark:bg-navy-900/60 border-y border-[#E5DAC8] dark:border-navy-700">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold mb-8 text-[#241E18] dark:text-[#FAF7F2]">
            25 Supported Document Categories &amp; 7 Date Types
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="card-surface p-6 border-l-4 border-l-[#7D6449]">
              <h3 className="font-bold text-[#67513A] dark:text-[#EDE4D5] mb-3">Personal Documents (11)</h3>
              <ul className="text-sm text-[#5C4E41] dark:text-stone-300 space-y-1.5">
                <li>• Income Certificate &amp; Non-Criminal Certificate</li>
                <li>• Passport &amp; Visa Expiry</li>
                <li>• Driving Licence, PUC Certificate &amp; FASTag</li>
                <li>• Student Pass / ID, Medical &amp; NOC Certificates</li>
                <li>• Other Government Certificates</li>
              </ul>
            </div>
            <div className="card-surface p-6 border-l-4 border-l-[#C8B394]">
              <h3 className="font-bold text-[#7D6449] dark:text-[#DFD1BA] mb-3">Business Documents (7)</h3>
              <ul className="text-sm text-[#5C4E41] dark:text-stone-300 space-y-1.5">
                <li>• FSSAI Licence &amp; Business NOC</li>
                <li>• Shop &amp; Establishment Licence</li>
                <li>• Business Registration (Permanent / GST / Udyam)</li>
                <li>• Fire Safety Certificate &amp; Commercial Insurance</li>
                <li>• Other Business Compliance Documents</li>
              </ul>
            </div>
            <div className="card-surface p-6 border-l-4 border-l-[#A89378]">
              <h3 className="font-bold text-[#6E5C4A] dark:text-stone-300 mb-3">Financial Commitments (7)</h3>
              <ul className="text-sm text-[#5C4E41] dark:text-stone-300 space-y-1.5">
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
            <Users className="h-6 w-6 text-[#7D6449] dark:text-[#EDE4D5]" />
            <Building2 className="h-6 w-6 text-[#B89F7D]" />
            <h3 className="text-xl font-bold">Personal, Family &amp; Business Workspaces</h3>
          </div>
          <p className="text-sm text-[#6E5C4A] dark:text-stone-400 leading-relaxed">
            Switch seamlessly between your Personal Vault, Family Vault (assign renewals to family members), and
            Business Compliance Workspace (branch-wise licences, employee records, and role-based permissions for
            Owners, Admins, and Members).
          </p>
        </div>

        <div id="security" className="card-surface p-6 space-y-4">
          <div className="flex items-center gap-3">
            <Lock className="h-6 w-6 text-[#7D6449] dark:text-[#EDE4D5]" />
            <h3 className="text-xl font-bold">Zero-Trust Document Security</h3>
          </div>
          <p className="text-sm text-[#6E5C4A] dark:text-stone-400 leading-relaxed">
            Files are encrypted at rest with AES-256-GCM inside private storage, accessed strictly via
            HMAC-signed 5-minute links, protected by workspace RBAC, rate limiting, and immutable audit logs.
          </p>
        </div>
      </section>

      <footer className="bg-[#F3EBDD] text-[#5C4E41] dark:bg-navy-900 dark:text-stone-300 border-t-4 border-[#C8B394] py-8 text-center text-xs">
        <div className="flex justify-center mb-3">
          <BrandLogo size="sm" variant="dark" showSubtitle />
        </div>
        ExpireAlert AI — Never Miss an Expiry. Never Forget a Payment.
      </footer>
    </div>
  );
}
