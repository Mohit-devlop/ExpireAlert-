"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  UploadCloud,
  Calendar,
  Bell,
  CreditCard,
  History,
  Sparkles,
  Bot,
  Users,
  Building2,
  BarChart3,
  Settings,
  ShieldCheck,
  LogOut,
  Moon,
  Sun,
  Menu,
  X,
  ChevronDown,
} from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { BrandLogo } from "./BrandLogo";

export interface SessionInfo {
  user: {
    id: string;
    email: string;
    fullName: string;
    preferredLanguage: string;
  };
  activeWorkspace: {
    id: string;
    name: string;
    type: string;
    memberRole: string;
  };
  workspaces: Array<{
    id: string;
    name: string;
    type: string;
    memberRole: string;
  }>;
  unreadNotifications: number;
}

const NAV_GROUPS = [
  {
    label: "Core",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/documents", label: "My Documents", icon: FileText },
      { href: "/documents/upload", label: "Upload & Scan", icon: UploadCloud },
      { href: "/calendar", label: "Expiry Calendar", icon: Calendar },
      { href: "/notifications", label: "Notifications", icon: Bell },
    ],
  },
  {
    label: "Payments & AI",
    items: [
      { href: "/autopay", label: "AutoPay Manager", icon: CreditCard },
      { href: "/payments/history", label: "Payment History", icon: History },
      { href: "/renewals", label: "Renewal Assistant", icon: Sparkles },
      { href: "/assistant", label: "AI Chat Assistant", icon: Bot },
    ],
  },
  {
    label: "Workspaces & Insights",
    items: [
      { href: "/workspaces/family", label: "Family Workspace", icon: Users },
      { href: "/workspaces/business", label: "Business Workspace", icon: Building2 },
      { href: "/reports", label: "Reports & Analytics", icon: BarChart3 },
    ],
  },
  {
    label: "Account",
    items: [
      { href: "/settings", label: "Profile & Settings", icon: Settings },
      { href: "/settings/security", label: "Security Settings", icon: ShieldCheck },
    ],
  },
];

export function AppShell({
  children,
  title,
  subtitle,
  actions,
}: {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [session, setSession] = useState<SessionInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  const loadSession = async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.status === 401) {
        router.replace("/login");
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setSession(data);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSession();
  }, [pathname]);

  const handleWorkspaceSwitch = async (workspaceId: string) => {
    await fetch("/api/workspaces/switch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workspaceId }),
    });
    window.location.reload();
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-navy-950">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-electric-500 border-t-transparent" />
          <p className="text-sm text-slate-500 dark:text-slate-400">Loading ExpireAlert AI...</p>
        </div>
      </div>
    );
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#F5EFE4] text-[#3B3128] dark:bg-navy-900 dark:text-stone-200">
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-[#E5DAC8] dark:border-white/10">
        <Link href="/dashboard">
          <BrandLogo size="sm" variant="dark" showSubtitle />
        </Link>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden rounded p-1 text-stone-500 hover:text-[#2F2720]"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Workspace Selector */}
      {session && (
        <div className="px-4 py-3 border-b border-[#E5DAC8] dark:border-white/10">
          <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#7D6A56] dark:text-stone-400 mb-1.5">
            Active Workspace
          </label>
          <div className="relative">
            <select
              value={session.activeWorkspace.id}
              onChange={(e) => handleWorkspaceSwitch(e.target.value)}
              className="w-full appearance-none rounded-lg border border-[#DDD0BC] bg-[#FFFFFF] px-3 py-2 pr-8 text-xs font-medium text-[#2F2720] focus:border-[#9E8466] focus:outline-none dark:border-navy-700 dark:bg-navy-800 dark:text-white"
            >
              {session.workspaces.map((ws) => (
                <option key={ws.id} value={ws.id}>
                  {ws.name} ({ws.type})
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-2.5 h-3.5 w-3.5 text-stone-500" />
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <div className="px-2.5 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#8A755C] dark:text-stone-400">
              {group.label}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href ||
                  (item.href !== "/dashboard" &&
                    item.href !== "/settings" &&
                    item.href !== "/documents" &&
                    pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition ${
                      active
                        ? "bg-[#FFFFFF] text-[#2F2720] font-semibold shadow-sm border border-[#E2D6C3] dark:bg-navy-800 dark:text-white dark:border-navy-700"
                        : "text-[#5C4E41] hover:bg-[#EDE4D5] hover:text-[#2F2720] dark:text-stone-300 dark:hover:bg-white/10"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0 text-[#7D6449] dark:text-[#D4C3AA]" />
                      {item.label}
                    </span>
                    {item.href === "/notifications" && (session?.unreadNotifications || 0) > 0 && (
                      <span className="rounded-full bg-[#DFD1BA] px-1.5 py-0.5 text-[10px] font-bold text-[#2F2720]">
                        {session?.unreadNotifications}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User Footer */}
      {session && (
        <div className="border-t border-[#E5DAC8] dark:border-white/10 p-3.5 flex items-center justify-between gap-2 bg-[#EFE7D9]/60 dark:bg-transparent">
          <div className="min-w-0">
            <div className="truncate text-xs font-semibold text-[#2F2720] dark:text-white">{session.user.fullName}</div>
            <div className="truncate text-[11px] text-[#7D6A56] dark:text-stone-400">{session.user.email}</div>
          </div>
          <button
            onClick={handleLogout}
            title="Sign out"
            className="rounded-lg p-2 text-[#6E5C4A] hover:bg-[#E5DAC8] hover:text-[#2F2720] dark:text-stone-400 dark:hover:bg-white/10 transition"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#FCFBF8] dark:bg-navy-950">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-[#E5DAC8] dark:border-navy-700 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 h-full shadow-2xl">{sidebarContent}</div>
          <div
            className="flex-1 bg-black/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur dark:border-navy-700/80 dark:bg-navy-900/95">
          <div className="civic-topbar-strip h-1 w-full" />
          <div className="flex items-center justify-between px-4 sm:px-6 py-3 gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden rounded-lg border border-slate-200 p-2 text-slate-600 dark:border-slate-700 dark:text-slate-300"
                aria-label="Open menu"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div className="min-w-0">
                {title && (
                  <h1 className="truncate text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
                    {title}
                  </h1>
                )}
                {subtitle && (
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {actions}
              <Link
                href="/documents/upload"
                className="hidden sm:inline-flex btn-primary py-1.5 px-3 text-xs"
              >
                <UploadCloud className="h-3.5 w-3.5" />
                Scan Document
              </Link>
              <Link
                href="/notifications"
                className="relative rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-navy-800"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {(session?.unreadNotifications || 0) > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                    {session?.unreadNotifications}
                  </span>
                )}
              </Link>
              <button
                onClick={toggleTheme}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-navy-800"
                aria-label="Toggle theme"
              >
                {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
